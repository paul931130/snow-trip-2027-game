// 七天的標準走法，單元測試和瀏覽器實走共用。一步是互動點 id，或 [id, 選項]。
export const ROUTE = {
  1: [['d1_tpe_checkin', 'carry'], 'd1_tpe_security', 'd1_tpe_gate_scan', 'd1_board_plane', ['d1_kix_immigration', 'ready'],
    'd1_kix_baggage', 'd1_kix_customs', 'd1_haruka_gate', 'd1_haruka_board', 'd1_osaka_umekita_exit', 'd1_hotel_hearton', 'd1_leave_room', 'd1_gear_thermal', 'd1_gear_beanie',
    'd1_gear_scarf_gloves', 'd1_gear_socks', 'd1_return_hotel', 'd1_sleep_finish'],
  2: ['d2_hida_arrival', 'd2_takayama_hotel', ['d2_sanmachi_stroll', 'quick'], ['d2_ajikura_ticket', 'take'],
    'd2_hidanosato_lightup', 'd2_taxi_return'],
  3: [['d3_miyagawa_market', 'quick'], 'd3_bus_to_shirakawa', 'd3_coin_locker', 'd3_observatory_view',
    ['d3_gassho_village', 'return'], 'd3_coin_locker', 'd3_bus_to_kanazawa'],
  4: [['d4_karen_kimono', { slot: '09:00', innerwear: 'low_collar' }], 'd4_kenrokuen_yukitsuri',
    ['d4_photo_spot', 'both_yukitsuri'], 'd4_higashi_chaya', 'd4_kimono_return'],
  5: ['d5_omicho_brunch', 'd5_walk_to_station', ['d5_icoca_charger', 2000], 'd5_shinkansen_gate', 'd5_shinkansen_train', 'd5_tsuruga_thunderbird', 'd5_thunderbird_train', 'd5_osaka_exit_gate'],
  6: ['d6_kaiyukan_notice', 'd6_metro_ride', 'd6_coupon_counter', 'd6_pick_consumables', 'd6_pick_clothes',
    ['d6_taxfree_register', { checkout: 'separate', coupons: true }]],
  7: ['d7_customs_kiosk', 'd7_baggage_drop', 'd7_security_boarding', 'd7_kix_gate_scan', 'd7_return_flight']
}
