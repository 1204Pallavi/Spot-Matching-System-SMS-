<!DOCTYPE html>
<html <?php language_attributes(); ?>><head><meta charset="<?php bloginfo('charset'); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<script>try{document.documentElement.dataset.theme=localStorage.getItem("th2")||"light"}catch(e){document.documentElement.dataset.theme="light"}</script>
<?php wp_head(); ?></head><body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<div id="bar"></div>
<header>
<a href="<?php echo esc_url(home_url('/')); ?>"><img id="logo" src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/logo.png" alt="<?php bloginfo('name'); ?>"></a>
<nav id="nav"><?php wp_nav_menu(['theme_location'=>'primary','container'=>false,'menu_class'=>'menu','fallback_cb'=>false]); ?></nav>
<button id="theme" aria-label="Toggle light/dark theme">&#9728;</button>
<button id="menu-toggle" aria-label="Menu">&#9776;</button>
</header>
