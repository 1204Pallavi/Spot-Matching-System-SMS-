<?php get_header(); ?>
<main id="app" class="site-main">
<div class="fade" data-p="<?php echo esc_attr(get_post_field('post_name', get_the_ID())); ?>" data-t="<?php echo esc_attr(get_the_title()); ?>">
<?php while (have_posts()) : the_post(); the_content(); endwhile; ?>
</div>
</main>
<?php get_footer(); ?>
