import type { Artboard } from '../types';

type SampleArtboard = Omit<Artboard, 'id' | 'createdAt'>;

export const sampleArtboards: SampleArtboard[] = [
    {
        label: 'Header',
        type: 'template-part',
        slug: 'header',
        position: { x: 50, y: 80 },
        size: { width: 500, height: 0 },
        blockContent: `<!-- wp:group {"layout":{"type":"flex","justifyContent":"space-between"},"style":{"spacing":{"padding":{"top":"20px","bottom":"20px","left":"30px","right":"30px"}}}} -->
<div class="wp-block-group" style="padding-top:20px;padding-right:30px;padding-bottom:20px;padding-left:30px">
<!-- wp:site-title {"style":{"typography":{"fontWeight":"700","fontSize":"18px"}}} /-->
<!-- wp:navigation {"layout":{"type":"flex","justifyContent":"right"},"style":{"typography":{"fontSize":"14px"}}} -->
<!-- wp:navigation-link {"label":"Work","url":"#"} /-->
<!-- wp:navigation-link {"label":"About","url":"#"} /-->
<!-- wp:navigation-link {"label":"Journal","url":"#"} /-->
<!-- wp:navigation-link {"label":"Contact","url":"#"} /-->
<!-- /wp:navigation -->
</div>
<!-- /wp:group -->`,
        isNew: false,
        createdBy: 'user',
    },
    {
        label: 'Hero',
        type: 'pattern',
        slug: 'hero',
        position: { x: 80, y: 280 },
        size: { width: 500, height: 0 },
        blockContent: `<!-- wp:cover {"overlayColor":"black","minHeight":400,"isDark":true,"style":{"spacing":{"padding":{"top":"80px","bottom":"80px","left":"40px","right":"40px"}}}} -->
<div class="wp-block-cover is-dark" style="padding-top:80px;padding-right:40px;padding-bottom:80px;padding-left:40px;min-height:400px">
<span aria-hidden="true" class="wp-block-cover__background has-black-background-color has-background-dim-100 has-background-dim"></span>
<div class="wp-block-cover__inner-container">
<!-- wp:heading {"textAlign":"left","level":1,"style":{"typography":{"fontSize":"48px","fontWeight":"700"}}} -->
<h1 class="wp-block-heading has-text-align-left" style="font-size:48px;font-weight:700">Crafting Digital Experiences</h1>
<!-- /wp:heading -->
<!-- wp:paragraph {"style":{"typography":{"fontSize":"18px"},"color":{"text":"#999999"}}} -->
<p class="has-text-color" style="color:#999999;font-size:18px">Design-driven development for brands that stand apart</p>
<!-- /wp:paragraph -->
<!-- wp:buttons -->
<div class="wp-block-buttons">
<!-- wp:button {"backgroundColor":"vivid-blue","style":{"border":{"radius":"4px"}}} -->
<div class="wp-block-button"><a class="wp-block-button__link has-vivid-blue-background-color has-background wp-element-button" style="border-radius:4px">View Work</a></div>
<!-- /wp:button -->
<!-- wp:button {"className":"is-style-outline","style":{"border":{"radius":"4px"}}} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" style="border-radius:4px">Get in Touch</a></div>
<!-- /wp:button -->
</div>
<!-- /wp:buttons -->
</div>
</div>
<!-- /wp:cover -->`,
        isNew: false,
        createdBy: 'user',
    },
    {
        label: 'Blog Post',
        type: 'template',
        slug: 'single',
        position: { x: 650, y: 60 },
        size: { width: 600, height: 0 },
        blockContent: `<!-- wp:group {"style":{"spacing":{"padding":{"top":"40px","bottom":"40px","left":"30px","right":"30px"}},"color":{"background":"#ffffff"}}} -->
<div class="wp-block-group has-background" style="background-color:#ffffff;padding-top:40px;padding-right:30px;padding-bottom:40px;padding-left:30px">
<!-- wp:image {"sizeSlug":"large","style":{"border":{"radius":"0px"},"color":{"duotone":["#8B7355","#F5F0EB"]}}} -->
<figure class="wp-block-image size-large"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='200' fill='%23d4c5a9'%3E%3Crect width='800' height='200'/%3E%3C/svg%3E" alt="Featured image placeholder"/></figure>
<!-- /wp:image -->
<!-- wp:paragraph {"style":{"typography":{"fontSize":"13px"},"color":{"text":"#888888"}}} -->
<p class="has-text-color" style="color:#888888;font-size:13px">March 15, 2026</p>
<!-- /wp:paragraph -->
<!-- wp:heading {"level":2,"style":{"typography":{"fontSize":"24px","fontWeight":"700"}}} -->
<h2 class="wp-block-heading" style="font-size:24px;font-weight:700">Designing for the Open Web</h2>
<!-- /wp:heading -->
<!-- wp:paragraph {"style":{"color":{"text":"#555555"},"typography":{"fontSize":"15px"}}} -->
<p class="has-text-color" style="color:#555555;font-size:15px">The WordPress ecosystem continues to evolve. Here's how we approach theme development with blocks at the center of every design decision...</p>
<!-- /wp:paragraph -->
</div>
<!-- /wp:group -->`,
        isNew: false,
        createdBy: 'user',
    },
    {
        label: 'Pricing Table',
        type: 'pattern',
        slug: 'pricing',
        position: { x: 570, y: 480 },
        size: { width: 500, height: 0 },
        blockContent: `<!-- wp:columns {"style":{"spacing":{"blockGap":{"left":"16px"}}}} -->
<div class="wp-block-columns">
<!-- wp:column {"style":{"color":{"background":"#ffffff"},"spacing":{"padding":{"top":"30px","bottom":"30px","left":"24px","right":"24px"}},"border":{"width":"1px","color":"#e0e0e0","radius":"8px"}}} -->
<div class="wp-block-column has-border-color has-background" style="border-color:#e0e0e0;border-width:1px;border-radius:8px;background-color:#ffffff;padding-top:30px;padding-right:24px;padding-bottom:30px;padding-left:24px">
<!-- wp:paragraph {"style":{"typography":{"fontSize":"12px","textTransform":"uppercase","letterSpacing":"2px"},"color":{"text":"#888888"}}} -->
<p class="has-text-color" style="color:#888888;font-size:12px;text-transform:uppercase;letter-spacing:2px">Starter</p>
<!-- /wp:paragraph -->
<!-- wp:heading {"level":2,"style":{"typography":{"fontSize":"42px","fontWeight":"800"}}} -->
<h2 class="wp-block-heading" style="font-size:42px;font-weight:800">$19</h2>
<!-- /wp:heading -->
<!-- wp:paragraph {"style":{"color":{"text":"#888888"},"typography":{"fontSize":"14px"}}} -->
<p class="has-text-color" style="color:#888888;font-size:14px">per month</p>
<!-- /wp:paragraph -->
</div>
<!-- /wp:column -->
<!-- wp:column {"style":{"color":{"background":"#1A1A1E","text":"#ffffff"},"spacing":{"padding":{"top":"30px","bottom":"30px","left":"24px","right":"24px"}},"border":{"radius":"8px"}}} -->
<div class="wp-block-column has-text-color has-background" style="color:#ffffff;background-color:#1A1A1E;border-radius:8px;padding-top:30px;padding-right:24px;padding-bottom:30px;padding-left:24px">
<!-- wp:paragraph {"style":{"typography":{"fontSize":"12px","textTransform":"uppercase","letterSpacing":"2px"},"color":{"text":"#6C5CE7"}}} -->
<p class="has-text-color" style="color:#6C5CE7;font-size:12px;text-transform:uppercase;letter-spacing:2px">Pro</p>
<!-- /wp:paragraph -->
<!-- wp:heading {"level":2,"style":{"typography":{"fontSize":"42px","fontWeight":"800"},"color":{"text":"#ffffff"}}} -->
<h2 class="wp-block-heading has-text-color" style="color:#ffffff;font-size:42px;font-weight:800">$49</h2>
<!-- /wp:heading -->
<!-- wp:paragraph {"style":{"color":{"text":"#888888"},"typography":{"fontSize":"14px"}}} -->
<p class="has-text-color" style="color:#888888;font-size:14px">per month</p>
<!-- /wp:paragraph -->
</div>
<!-- /wp:column -->
</div>
<!-- /wp:columns -->`,
        isNew: false,
        createdBy: 'user',
    },
    {
        label: 'Footer',
        type: 'template-part',
        slug: 'footer',
        position: { x: 30, y: 560 },
        size: { width: 500, height: 0 },
        blockContent: `<!-- wp:group {"style":{"spacing":{"padding":{"top":"20px","bottom":"20px","left":"30px","right":"30px"}},"color":{"background":"#ffffff"}},"layout":{"type":"flex","justifyContent":"space-between"}} -->
<div class="wp-block-group has-background" style="background-color:#ffffff;padding-top:20px;padding-right:30px;padding-bottom:20px;padding-left:30px">
<!-- wp:paragraph {"style":{"typography":{"fontSize":"13px"},"color":{"text":"#888888"}}} -->
<p class="has-text-color" style="color:#888888;font-size:13px">\u00a9 2026 Artisan Studio. All rights reserved.</p>
<!-- /wp:paragraph -->
<!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap"},"style":{"spacing":{"blockGap":"20px"}}} -->
<div class="wp-block-group">
<!-- wp:paragraph {"style":{"typography":{"fontSize":"13px"}}} -->
<p style="font-size:13px"><a href="#">Privacy</a></p>
<!-- /wp:paragraph -->
<!-- wp:paragraph {"style":{"typography":{"fontSize":"13px"}}} -->
<p style="font-size:13px"><a href="#">Terms</a></p>
<!-- /wp:paragraph -->
<!-- wp:paragraph {"style":{"typography":{"fontSize":"13px"}}} -->
<p style="font-size:13px"><a href="#">Sitemap</a></p>
<!-- /wp:paragraph -->
</div>
<!-- /wp:group -->
</div>
<!-- /wp:group -->`,
        isNew: false,
        createdBy: 'user',
    },
];
