The reason it looks like there are more than 3 font sizes is because of **optical illusions caused by font families, weights, and letter-spacing**.

Even when two pieces of text are set to the exact same CSS pixel size (e.g., both are exactly 22px), they will look like completely different sizes to the human eye if they use different typography rules.

Here is why it looks like more than 3 sizes in your screenshot:

1. **Font Family Differences:** The title uses **Space Grotesk** (`font-primary`), while the paragraph uses **Karla** (`font-secondary`). Space Grotesk has a much larger "x-height" and wider character spacing. At the exact same 22px size, Space Grotesk looks physically larger than Karla.
2. **Font Weight Differences:** The title is `font-medium` (thicker), while the paragraph is `font-light` (thinner). Thicker text occupies more visual space, making it look larger.
3. **Letter Spacing (Tracking):** The tags ("PERSPECTIVE") are uppercase with wide letter-spacing (`tracking-[0.4em]`). This stretches the text horizontally, making the font feel like a completely different scale.
4. **Contrast and Negative Space:** The footer ("4 min read") uses the exact same `t-body` class as the paragraph above it. However, because it is much fainter (`text-white/40`) and sitting alone surrounded by empty space, it creates an optical illusion that makes it look smaller than the dense paragraph block.

So mathematically in the CSS, there are strictly 3 font sizes. But optically, your eyes perceive 4 or 5 different sizes because the typography is changing shape, weight, and density.

If you want the website to truly **look** like it only has 3 sizes, we need to stop mixing fonts. We would need to use `font-primary` for EVERYTHING, or `font-secondary` for EVERYTHING. 

Do you want me to unify the font family across the cards so that the 3 sizes actually look identical to the eye?
