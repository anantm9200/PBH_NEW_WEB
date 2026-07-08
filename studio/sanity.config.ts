import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {orderableDocumentListDeskItem} from '@sanity/orderable-document-list'

export default defineConfig({
  name: 'default',
  title: 'pbh-web',

  projectId: '5nzj8z3i',
  dataset: 'production',

  plugins: [
    structureTool({
      structure: (S, context) => {
        return S.list()
          .title('Content')
          .items([
            // Add the orderable list for case studies
            orderableDocumentListDeskItem({
              type: 'caseStudy',
              title: 'Case Studies',
              S,
              context,
            }),
            // Add the orderable list for team members
            orderableDocumentListDeskItem({
              type: 'teamMember',
              title: 'Team Members',
              S,
              context,
            }),
            // Add all other document types, filtering out orderable types so they don't appear twice
            ...S.documentTypeListItems().filter(
              (listItem) => !['caseStudy', 'teamMember'].includes(listItem.getId() as string)
            ),
          ])
      },
    }),
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
  },
})
