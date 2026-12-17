-- Separate from ranked and open queues. A room UUID is an invitation, never a player credential.
create table arena.invites (like arena.games including all);
alter table arena.invites enable row level security;
alter table arena.invites add column mode text not null default 'duel';
create function arena.invite(token text,op text,match_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me bytea; g arena.invites; seat int; t timestamptz;
 i int; u jsonb; v jsonb; f int; d int; cost int; diff int;
begin
 if token is null or token !~ '^[0-9a-f]{64}$' then raise exception 'invalid guest'; end if;
 me:=sha256(convert_to(token,'UTF8'));
 if op in ('duel','coop') then
  delete from arena.invites where created<now()-interval '10 minutes';
  insert into arena.invites(a,mode) values(me,op) returning * into g;
 elsif op='join' then
  update arena.invites set b=me,ping2=now(),started=now()+interval '2 seconds'
   where id=match_id and a<>me and b is null and result is null and ping1>now()-interval '12 seconds'
    and created>now()-interval '5 minutes' returning * into g;
  if not found then return '{"expired":true}'; end if;
 else
  select * into g from arena.invites where id=match_id and me in (a,b) for update;
  if not found then return '{"expired":true}'; end if;
 end if;
 t:=clock_timestamp();
 seat:=case when me=g.a then 1 else 2 end;
 if g.result is null then
  if op='leave' or (g.b is null and (g.ping1<t-interval '12 seconds' or g.created<t-interval '5 minutes')) then g.result:='left';
  elsif g.b is not null then
   if least(g.ping1,g.ping2)<t-interval '15 seconds' then g.result:='left'; end if;
   while g.result is null and g.tick<floor(extract(epoch from t-g.started)) loop
    g.tick:=g.tick+1;
    for i in 1..2 loop
     u:=g.players->i::text;
     f:=greatest(0,(u->>'foes')::int+4+g.tick/5-(u->>'atk')::int);
     d:=case when f>12 then least(12,f/5) else 0 end;
     u:=u||jsonb_build_object('gold',(u->>'gold')::int+3,'foes',f,
      'hp',greatest(0,(u->>'hp')::int-greatest(0,d-(u->>'shield')::int)),
      'shield',greatest(0,(u->>'shield')::int-d));
     g.players:=jsonb_set(g.players,array[i::text],u);
    end loop;
    u:=g.players->'1';v:=g.players->'2';
    if g.tick>=60 or u->>'hp'='0' or v->>'hp'='0' then
     diff:=(u->>'hp')::int-(v->>'hp')::int;
     if diff=0 and u->>'hp'<>'0' then
      diff:=(v->>'foes')::int-(u->>'foes')::int;
      if diff=0 then diff:=(u->>'atk')::int-(v->>'atk')::int; end if;
     end if;
     g.result:=case when g.mode='coop' then case when (u->>'hp')::int>0 and (v->>'hp')::int>0 then 'clear' else 'lost' end when diff>0 then 'one' when diff<0 then 'two' else 'draw' end;
    end if;
   end loop;
   u:=g.players->seat::text;v:=g.players->(3-seat)::text;
   cost:=case op when '0' then 14 when '1' then 9 when '2' then 12 when 'send' then 18 end;
   if g.result is null and t>=g.started and (u->>'ready')::int<=g.tick and (u->>'gold')::int>=cost then
    u:=u||jsonb_build_object('ready',g.tick+1,'gold',(u->>'gold')::int-cost);
    case op
     when '0' then u:=u||jsonb_build_object('atk',(u->>'atk')::int+1);
     when '1' then u:=u||jsonb_build_object('foes',greatest(0,(u->>'foes')::int-40));
     when '2' then u:=u||jsonb_build_object('hp',least(100,(u->>'hp')::int+14),'shield',(u->>'shield')::int+5);
     when 'send' then
      if g.mode='coop' then
       v:=v||jsonb_build_object('shield',(v->>'shield')::int+20,'foes',greatest(0,(v->>'foes')::int-30));
      else v:=v||jsonb_build_object('foes',(v->>'foes')::int+25); end if;
    end case;
    g.players:=jsonb_build_object(seat::text,u,(3-seat)::text,v);
   end if;
  end if;
  update arena.invites set players=g.players,tick=g.tick,result=g.result,
   ping1=case when seat=1 then t else ping1 end,ping2=case when seat=2 then t else ping2 end where id=g.id;
 end if;
 return jsonb_build_object('id',g.id,'seat',seat,'waiting',g.b is null,'starting',t<g.started,
 'game',jsonb_build_object('mode',g.mode,'start',0,'tick',g.tick,'players',g.players,'end',g.result));
end $$;
revoke all on function arena.invite from public;
grant usage on schema arena to anon,authenticated;
grant execute on function arena.invite to anon,authenticated;
create function public.nyam_invite(token text,op text,match_id uuid default null)
returns jsonb language sql security invoker set search_path='' as $$
 select arena.invite(token,op,match_id)
$$;
revoke all on function public.nyam_invite from public;
grant execute on function public.nyam_invite to anon,authenticated;
