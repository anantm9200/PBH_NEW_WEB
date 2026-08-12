import { defineField, defineType } from 'sanity'
import { orderRankField } from '@sanity/orderable-document-list'

export default defineType({
  name: 'teamMember',
  title: 'Team Member',
  type: 'document',
  fields: [
    orderRankField({ type: 'teamMember' }),
    defineField({
      name: 'id',
      title: 'Unique ID',
      type: 'string',
      description: 'Optional. Only needed if you want this document to match/update one of the original placeholder team members from code. Leave blank for anyone new — they will still show up correctly.',
    }),
    defineField({
      name: 'category',
      title: 'Founder or Core Team?',
      type: 'string',
      description: 'Founders appear individually in the featured Leadership section (any number of founders is supported). Everyone else appears in the Core House grid.',
      options: {
        list: [
          { title: 'Founder', value: 'founder' },
          { title: 'Core Team', value: 'coreTeam' },
        ],
        layout: 'radio',
      },
      initialValue: 'coreTeam',
      validation: (Rule) => Rule.required(),
    }),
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
      description: 'Quote displayed on hover — the image lifts up to reveal this text underneath.',
    }),
    defineField({
      name: 'linkedin',
      title: '🔗 LinkedIn Profile URL',
      type: 'url',
      description: 'Paste the full LinkedIn profile URL here (e.g. https://www.linkedin.com/in/username). This will display the official LinkedIn logo on hover over the team member\'s photo on the website.',
      validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'bio',
      title: 'Short Bio (Preview)',
      type: 'text',
      description: 'A brief 2-3 line summary that appears on the card itself.',
    }),
    defineField({
      name: 'fullBio',
      title: 'Full Bio (Read More Popup)',
      type: 'text',
      description: 'The complete, detailed bio that appears when a user clicks "Read More". You can use line breaks here to separate paragraphs.',
    }),
  ],
})
