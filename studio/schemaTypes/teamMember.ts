import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'teamMember',
  title: 'Team Member',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      description: 'The name of the team member.',
    }),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      description: 'The role or title of the team member.',
    }),
    defineField({
      name: 'image',
      title: 'Profile Image',
      type: 'image',
      description: 'Upload a portrait image (3:4 aspect ratio). Recommended dimensions: 1200x1600 pixels. DO NOT upload square images.',
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: 'imageAspectRatio',
      title: 'Image Aspect Ratio',
      type: 'string',
      description: 'Optional: Aspect ratio (e.g. "3/4", "1/1", "16/9"). Defaults to "3/4".',
    }),
    defineField({
      name: 'imageWidth',
      title: 'Image Width',
      type: 'string',
      description: 'Optional: Custom width (e.g. "100%", "300px"). Defaults to "100%".',
    }),
    defineField({
      name: 'imageHeight',
      title: 'Image Height',
      type: 'string',
      description: 'Optional: Custom height (e.g. "auto", "400px"). Defaults to "auto".',
    }),
    defineField({
      name: 'quote',
      title: 'Quote',
      type: 'text',
      description: 'Optional quote to display on the team card (shows in a beige box below the photo).',
    }),
    defineField({
      name: 'bio',
      title: 'Bio',
      type: 'text',
    }),
    defineField({
      name: 'order',
      title: 'Order',
      type: 'number',
      description: 'Order of appearance on the site (e.g., 1, 2, 3).',
    }),
  ],
})
