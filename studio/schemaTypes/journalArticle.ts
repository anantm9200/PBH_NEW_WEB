import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'journalArticle',
  title: 'Journal Article',
  type: 'document',
  fields: [
    defineField({
      name: 'author',
      title: 'Author',
      type: 'string',
    }),
    defineField({
      name: 'date',
      title: 'Date',
      type: 'string',
    }),
    defineField({
      name: 'excerpt',
      title: 'Excerpt',
      type: 'string',
    }),
    defineField({
      name: 'heroMedia',
      title: 'Hero / Card Media',
      type: 'object',
      description: 'Image, GIF, or video used on the Journal card and the article page hero. For best results, use standard widescreen (e.g. 1920x1080px or 1200x630px). The article page will automatically scale to fit your exact uploaded dimensions without cropping.',
      fields: [
        defineField({
          name: 'mediaType',
          title: 'Media Type',
          type: 'string',
          options: {
            list: [
              {title: 'Image / GIF', value: 'image'},
              {title: 'Video', value: 'video'},
            ],
            layout: 'radio',
          },
        }),
        defineField({
          name: 'image',
          title: 'Image or GIF',
          type: 'image',
          description: 'Recommended: 1920x1080px (16:9) or 1200x630px. This image is used for both the featured card and the article page hero banner. The article page automatically adapts to your exact dimensions without cutting.',
          options: {hotspot: true},
          hidden: ({parent}) => parent?.mediaType === 'video',
        }),
        defineField({
          name: 'video',
          title: 'Video File',
          type: 'file',
          description: 'Recommended: 1080p (1920x1080px) MP4 format. The website will automatically scale the video player to fit these dimensions.',
          options: {accept: 'video/*'},
          hidden: ({parent}) => parent?.mediaType !== 'video',
        }),
        defineField({
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
        }),
      ],
    }),
    defineField({
      name: 'body',
      title: 'Article Body',
      type: 'array',
      of: [{type: 'block'}, {type: 'image'}],
      description: 'Main article text.',
    }),
    defineField({
      name: 'id',
      title: 'Id',
      type: 'string',
    }),
    defineField({
      name: 'tag',
      title: 'Tag',
      type: 'string',
    }),
    defineField({
      name: 'time',
      title: 'Time',
      type: 'string',
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
    }),
    defineField({
      name: 'type',
      title: 'Type',
      type: 'string',
    }),
    defineField({
      name: 'seoTitle',
      title: 'SEO Title',
      type: 'string',
      description: 'Format: Primary Keyword + Use Case / Buyer Intent + Location. Max 60 characters.',
      validation: Rule => Rule.max(60).warning('SEO Titles should be under 60 characters for best Google display.')
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta Description',
      type: 'text',
      description: 'One sentence. No keyword stuffing. Keep it under 155 characters.',
      validation: Rule => Rule.max(155).warning('Meta descriptions should be under 155 characters.')
    }),
    defineField({
      name: 'focusKeyword',
      title: 'Primary Keyword',
      type: 'string',
      description: 'The single phrase this page must rank for.'
    }),
    defineField({
      name: 'secondaryKeywords',
      title: 'Secondary Keywords',
      type: 'array',
      description: 'Supporting keywords for AIO/GEO. Add one per entry.',
      of: [{ type: 'string' }]
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      description: 'The URL-friendly identifier for this article (e.g. sciart-for-brands). Used to generate the article URL.',
      options: {
        source: 'title',
        maxLength: 96,
      }
    }),
    defineField({
      name: 'bodyImages',
      title: 'In-Article Images',
      type: 'array',
      description: 'Additional images referenced within the article body. Recommended dimensions: 1600x900px (16:9) or 1200x1200px (1:1) depending on the content. Ensure alt text is provided for SEO.',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'image', title: 'Image', type: 'image', options: { hotspot: true } }),
          defineField({ name: 'alt', title: 'Alt Text', type: 'string' }),
          defineField({ name: 'caption', title: 'Caption (optional)', type: 'string' }),
        ],
        preview: {
          select: { title: 'alt', media: 'image' },
          prepare({ title, media }) { return { title: title || 'Untitled Image', media }; }
        }
      }]
    }),
    defineField({
      name: 'ctaBlock',
      title: 'CTA Block (end of article)',
      type: 'object',
      description: 'Call-to-action shown at the bottom of the article page.',
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({ name: 'text', title: 'CTA Body Text', type: 'text', description: 'e.g. "Communicating an idea rooted in science? Talk to PurpleBlue House."' }),
        defineField({ name: 'buttonLabel', title: 'Button Label', type: 'string', description: 'e.g. "Build My Brand Blueprint"' }),
      ]
    }),
    defineField({
      name: 'pageFaqs',
      title: 'Page-Specific FAQs',
      type: 'array',
      description: 'Select 5-8 specific FAQs related to this article. If left blank, the global FAQs will be used.',
      of: [{type: 'reference', to: [{type: 'faq'}]}]
    })
  ],
})
