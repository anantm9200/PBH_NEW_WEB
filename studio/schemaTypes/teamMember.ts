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
      title: 'Profile Image (1200 × 1600 px — 3:4)',
      type: 'image',
      description: 'Upload a portrait image at 1200 × 1600 px (3:4 aspect ratio) for the best fit. Hotspot lets you control which part of the image stays centered.',
      options: {
        hotspot: true,
      },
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
