-- All writes are scoped to auth.uid(). Never use local saves for competitive scores.
create table arena.profiles (
 uid uuid primary key references auth.users(id) on delete cascade,
 number bigint generated always as identity unique,
 rev integer not null default 1, snapshot jsonb not null,
 secret text default gen_random_uuid()::text||gen_random_uuid()::text
);

create table arena.season (
 season int, uid uuid references arena.profiles(uid) on delete cascade,
 points integer default 1000, games int default 0, clan int, honor int default 0, damage int default 0,last_hit timestamptz,
 primary key(season,uid)
);
create index on arena.season(season,points desc);
alter table arena.profiles enable row level security;
alter table arena.season enable row level security;

create function arena.cloud(cmd text, data jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 who uuid:=auth.uid(); p arena.profiles; revno int;
begin
 if who is null then raise exception 'login'; end if;
 if cmd in ('login','save') then
  if jsonb_typeof(data->'snapshot') is distinct from 'object' or pg_column_size(data)>1048576 then raise exception 'snapshot'; end if;
  if cmd='login' then
   insert into arena.profiles(uid,snapshot) values(who,data->'snapshot') on conflict do nothing;
  else
   update arena.profiles set snapshot=data->'snapshot',rev=rev+1 where uid=who and rev=(data->>'rev')::int returning rev into revno;
   if not found then raise exception 'conflict'; end if;
   return jsonb_build_object('rev',revno);
  end if;
 end if;
 select * into strict p from arena.profiles where uid=who;
 return jsonb_build_object('rev',p.rev,'number',p.number,'snapshot',case when cmd='login' then p.snapshot end);
end $$;
revoke all on function arena.cloud from public,anon;
grant execute on function arena.cloud to authenticated;
create function public.nyam_cloud(cmd text,data jsonb) returns jsonb language sql security invoker set search_path='' as $$
 select arena.cloud(cmd,data)
$$;
revoke all on function public.nyam_cloud from public,anon;
grant execute on function public.nyam_cloud to authenticated;

-- Isolated queue using the same authoritative tick rules, with a server-only key.
create table arena.ranked (like arena.games including all);
alter table arena.ranked enable row level security;
alter table arena.ranked add column settled boolean default false;
do $migration$
declare src text:=pg_get_functiondef('arena.run(text,text,uuid)'::regprocedure);
begin
 src:=replace(replace(replace(src,'arena.run(','arena.ranked_run('),'arena.games','arena.ranked'),'704191','704192');
 if position('arena.ranked_run(' in src)=0 then raise exception 'missing game engine'; end if;
 execute src;
end $migration$;
revoke all on function arena.ranked_run from public,anon,authenticated;

create function arena.compete(cmd text,mid uuid,choice int)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 who uuid:=auth.uid(); p arena.profiles; s int:=floor((extract(epoch from now())+32400)/2419200);
 me arena.season; r jsonb; g arena.ranked; winner int; first_id uuid; second_id uuid;
begin
 select * into strict p from arena.profiles where uid=who;
 insert into arena.season(season,uid) values(s,who) on conflict do nothing;
 if cmd='clan' and choice between 1 and 3 then
  update arena.season set clan=choice where season=s and uid=who and clan is null;
 end if;
 select * into me from arena.season where season=s and uid=who;
 if cmd in ('boss','hit') then
  if cmd='hit' and choice between 1 and 3 then
   update arena.season set last_hit=now(),damage=damage+case when choice=1+floor(extract(epoch from now())/6)::bigint%3 then 300 else 100 end
   where uid=who and season=s and (last_hit is null or last_hit<now()-interval '3 seconds') returning * into me;
   if not found then select * into me from arena.season where uid=who and season=s; end if;
  end if;
  return jsonb_build_object('total',(select coalesce(sum(damage),0) from arena.season where season=s),
    'mine',me.damage,'weak',1+floor(extract(epoch from now())/6)::bigint%3,
    'wait',greatest(0,ceil(3-extract(epoch from now()-me.last_hit))));
 end if;
 if cmd in ('board','clan') then
  return jsonb_build_object('number',p.number,'season',s,'points',me.points,'games',me.games,'clan',me.clan,'honor',me.honor,
   'leaders',(select jsonb_agg(row_to_json(x)) from (select number,points from arena.season join arena.profiles using(uid) where season=s and games>0 order by points desc,number limit 10)x),
   'clans',(select jsonb_object_agg(clan,n) from (select clan,sum(honor) n from arena.season where season=s and clan is not null group by clan)x),
   'previous',(select honor from arena.season where season=s-1 and uid=who));
 end if;
 r:=arena.ranked_run(replace(p.secret,'-',''),cmd,mid);
 if r->'game'->>'end' is null then return r; end if;
 select * into strict g from arena.ranked where id=(r->>'id')::uuid for update;
 if not g.settled and g.b is not null then
  update arena.ranked set settled=true where id=g.id;
  s:=floor((extract(epoch from g.started)+32400)/2419200);
  winner:=case g.result when 'one' then 1 when 'two' then 2 when 'left' then
    case when cmd='leave' then 3-(r->>'seat')::int when (r->>'seat')::int=1 and g.ping2<now()-interval '15 seconds' then 1 when (r->>'seat')::int=2 and g.ping1<now()-interval '15 seconds' then 2 end else 0 end;
  if winner is not null then
   select uid into first_id from arena.profiles where sha256(convert_to(replace(secret,'-',''),'UTF8'))=g.a;
   select uid into second_id from arena.profiles where sha256(convert_to(replace(secret,'-',''),'UTF8'))=g.b;
   update arena.season set games=games+1,
    points=greatest(0,points+case when winner=0 then 0 when (uid=first_id)=(winner=1) then 20 else -20 end),
    honor=honor+case when g.tick<10 then 0 when winner=0 then 2 when (uid=first_id)=(winner=1) then 5 else 1 end
    where season=s and uid in(first_id,second_id);
  end if;
 end if;
 return r;
end $$;
revoke all on function arena.compete from public,anon;
grant execute on function arena.compete to authenticated;
create function public.nyam_compete(cmd text,mid uuid default null,choice int default null)
returns jsonb language sql security invoker set search_path='' as $$
 select arena.compete(cmd,mid,choice)
$$;
revoke all on function public.nyam_compete from public,anon;
grant execute on function public.nyam_compete to authenticated;
