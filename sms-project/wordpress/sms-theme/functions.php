<?php
/* ===== Edit these two lines ===== */
define('SMS_SHOP', 'https://www.spot-nordic.com/shop/');
define('SMS_CREDIT_NAME', 'Zeta Ai Labs Pvt Ltd');
define('SMS_CREDIT_URL', 'https://www.zetaailabs.com/');
function sms_credit() { return SMS_CREDIT_URL ? '<a href="' . esc_url(SMS_CREDIT_URL) . '" target="_blank" rel="noopener">' . esc_html(SMS_CREDIT_NAME) . '</a>' : esc_html(SMS_CREDIT_NAME); }

add_action('after_setup_theme', function () {
  add_theme_support('title-tag'); add_theme_support('post-thumbnails'); add_theme_support('editor-styles'); add_theme_support('html5', ['style', 'script']);
  add_editor_style('style.css');
  register_nav_menus(['primary' => 'Main menu', 'footer_shop' => 'Footer: Shop', 'footer_res' => 'Footer: Resources', 'footer_co' => 'Footer: Company']);
});
add_action('wp_enqueue_scripts', function () {
  $v = wp_get_theme()->get('Version');
  wp_enqueue_style('sms', get_stylesheet_uri(), [], $v);
  wp_enqueue_script('sms-js', get_template_directory_uri() . '/assets/theme.js', [], $v, true);
});
/* keep internal links working even if WordPress lives in a sub-folder */
add_filter('the_content', function ($c) { return preg_replace('~href="/([a-z0-9-]+)/"~', 'href="' . esc_url(home_url('/')) . '$1/"', $c); });

/* One-time setup after the pages are imported: menus + home page. Runs on the next wp-admin page load. */
add_action('admin_init', function () {
  if (get_option('sms_setup_v4')) return;
  $home = get_page_by_path('home'); if (!$home) return;
  $page = function ($m, $slug, $parent = 0, $cls = '') {
    $p = get_page_by_path($slug); if (!$p) return 0;
    return wp_update_nav_menu_item($m, 0, ['menu-item-type' => 'post_type', 'menu-item-object' => 'page', 'menu-item-object-id' => $p->ID, 'menu-item-parent-id' => $parent, 'menu-item-classes' => $cls, 'menu-item-status' => 'publish']);
  };
  $link = function ($m, $title, $url, $parent = 0) {
    return wp_update_nav_menu_item($m, 0, ['menu-item-type' => 'custom', 'menu-item-title' => $title, 'menu-item-url' => $url, 'menu-item-parent-id' => $parent, 'menu-item-status' => 'publish']);
  };
  $main = wp_create_nav_menu('SMS Main menu v4'); $f1 = wp_create_nav_menu('SMS Footer Shop v4'); $f2 = wp_create_nav_menu('SMS Footer Resources v4'); $f3 = wp_create_nav_menu('SMS Footer Company v4');
  foreach ([$main, $f1, $f2, $f3] as $m) if (is_wp_error($m)) return;
  $page($main, 'home'); $page($main, 'what'); $page($main, 'systems');
  $for = $link($main, 'For you', '#');
  foreach (['ready', 'designers', 'brands', 'agencies', 'printshops', 'manufacturers', 'training'] as $s) $page($main, $s, $for);
  $page($main, 'eco'); $page($main, 'articles');
  $page($main, 'faq'); $page($main, 'contact'); $page($main, 'shop', 0, 'nav-shop');
  $page($f1, 'shop'); $page($f1, 'training'); $page($f1, 'agencies');
  $page($f2, 'articles'); $page($f2, 'news'); $page($f2, 'faq'); $page($f2, 'pantone'); $link($f2, 'SMS catalog (PDF)', 'https://www.spotmatchingsystem.com/SMS_catalog_Euro.pdf');
  $page($f3, 'about'); $page($f3, 'contact'); $page($f3, 'website'); $page($f3, 'privacy'); $page($f3, 'terms'); $link($f3, 'LinkedIn', 'https://www.linkedin.com/company/spot-matching-system/');
  set_theme_mod('nav_menu_locations', ['primary' => $main, 'footer_shop' => $f1, 'footer_res' => $f2, 'footer_co' => $f3]);
  update_option('show_on_front', 'page'); update_option('page_on_front', $home->ID);
  update_option('sms_setup_v4', 1);
});
