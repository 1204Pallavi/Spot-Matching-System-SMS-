<section class="why-img"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/why-choose-sms.png" alt="Why choose SMS? 3C cross-media colour consistency, no proprietary inks or subscriptions, accurate on all calibrated screens, built for global ISO printing standards, future-proof for modern branding" width="425" height="328" loading="lazy"></section>
<section class="cta"><h2>Ready to Standardize Your Colour Workflow?</h2><p>Join the global network of SMS READY professionals. Equip your team with the tools to achieve total colour predictability.</p><a class="btn" href="<?php echo esc_url(SMS_SHOP); ?>" target="_blank" rel="noopener">Browse Store</a><a class="btn o" href="<?php echo esc_url(home_url('/contact/')); ?>">Contact Sales</a></section>
<footer id="foot"><div class="fg">
<div><b class="fl">SPOT-NORDIC</b><p>Developer of the Spot Matching System&reg;. Predictable colour across print, web, mobile and real screens.</p></div>
<div><h4>Shop</h4><?php wp_nav_menu(['theme_location'=>'footer_shop','container'=>false,'menu_class'=>'menu','fallback_cb'=>false]); ?></div>
<div><h4>Resources</h4><?php wp_nav_menu(['theme_location'=>'footer_res','container'=>false,'menu_class'=>'menu','fallback_cb'=>false]); ?></div>
<div><h4>Company</h4><?php wp_nav_menu(['theme_location'=>'footer_co','container'=>false,'menu_class'=>'menu','fallback_cb'=>false]); ?></div>
</div>
<p class="cp">&copy; <?php echo date('Y'); ?> Spot-Nordic &middot; <a href="https://www.spot-nordic.com" target="_blank" rel="noopener">www.spot-nordic.com</a> &middot; All rights reserved. &middot; <a href="<?php echo esc_url(home_url('/website/')); ?>">Website by <?php echo sms_credit(); ?></a></p>
</footer>
<button id="totop" aria-label="Back to top">&uarr;</button>
<?php wp_footer(); ?></body></html>
