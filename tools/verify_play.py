"""Run from either checkout with Python 3.11+, Pillow, Node, Chromium and Playwright.
python tools/verify_play.py [--root /path/to/gh-pages] runs against local files.
"""
import argparse
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import sys
import threading


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    source = Path(__file__).resolve().parents[1]
    cli = argparse.ArgumentParser()
    cli.add_argument('--root', type=Path, default=source, help='web root for the served browser suite')
    root = cli.parse_args().root.resolve()
    if not (root/'play/index.html').is_file():
        cli.error('missing play/index.html')
    def run(*args):
        print('+', *args, flush=True)
        subprocess.run(args, cwd=source, check=True)

    run(sys.executable, 'tools/release_assets.py', '--root', str(root))
    if root == source:
        run(sys.executable, '-m', 'unittest', 'tools.test_release_assets', 'tools.test_sprite_pipeline',
            'tools.test_guardian_paths', 'tools.test_recipe_compare', 'tools.test_balance_engine', 'tools.test_recipe_research', 'tools.test_character_package', 'tools.test_sprite_batch', 'tools.test_audit_play','tools.test_art_intake','tools.test_gemini_register','tools.test_raw_actor_sheet','tools.test_culinary_import','tools.test_combat_catalog','tools.test_commerce_catalog','tools.test_pantry_registry')
        run("node","tools/test_joker_balance.cjs")
        run('node','tools/test_pantry_data.cjs')
        run('node','tools/test_pantry_engine.cjs')
        for test in sorted((source/'tools').glob('test-*.cjs')):
            run('node',str(test))
        for test in ['test_play_battle','test_first_guide','test_rewards','test_simulate_growth']:
            run(sys.executable, f'tools/{test}.py')
    handler = functools.partial(Quiet, directory=str(root))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        try:
            run(sys.executable,'tools/test_guide15.py',f'http://127.0.0.1:{server.server_port}/play/','--reload')
            for test in ['test_save_recovery','test_exchange_goal','test_exchange_recipes','test_guide15','test_royal_preview','test_guardian_ui','play_ui_smoke','test_play_dialogs','test_strategy','test_contacts','test_terrain','test_first_strategy','test_orchard','test_spares','test_second_cook','test_opening_trade','test_battle_css','test_load_recovery','test_storage_quota','test_save_exit','test_background_save','test_summon_compare','test_merge_targets','test_guardian_upgrade','test_food_shots','test_slot_faces','test_impact_settings','test_highlights','test_retry_lead','test_unit_lock','test_restaurant','test_shop_layout','test_theme_maps','test_ai_duel','test_duel_recap','test_control_side','test_resume','test_battle_reload','test_checkpoint_edges','test_fx_catalog','test_joker_catalog','test_joker_refresh','test_raw_runtime','test_damage_targets','test_motion_bank','test_motion_faults','test_raw_delivery','test_pantry_battle','test_pantry_icons','test_pantry_swaps','test_pantry_goals']:
                run(sys.executable, f'tools/{test}.py', f'http://127.0.0.1:{server.server_port}/play/')
            run(sys.executable,'tools/test_motion_bank.py',f'http://127.0.0.1:{server.server_port}/play/?ingredientDeck=1','--live-only')
            run(sys.executable,'tools/test_motion_clock.py',f'http://127.0.0.1:{server.server_port}/play/?ingredientDeck=1')
            run(sys.executable,'tools/test_dense_clock.py',f'http://127.0.0.1:{server.server_port}/play/?ingredientDeck=1')
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
