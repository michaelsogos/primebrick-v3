// slice-4 curated target metadata — single source of truth, imported by spec + implementation.
export const TARGETS = {
  'trash-arrow-up': {
    '$schema': '../icon.schema.json',
    contributors: ['colebemis', 'csandman', 'ericfennis', 'karsa-mistmere', 'michaelsogos'],
    'use-cases': [
      'Restoring deleted files or records from a trash bin',
      'Recovering emails deleted by mistake',
    ],
    tags: ['$extends:trash', 'restore', 'undelete', 'recover', 'retrieve'],
    categories: ['$extends:trash'],
  },
  'table-dictionary': {
    '$schema': '../icon.schema.json',
    contributors: ['colebemis', 'zenoamaro', 'ericfennis', 'csandman', 'mittalyashu', 'michaelsogos'],
    'use-cases': [
      'Managing lookup tables in reference-data settings',
      'Editing dictionary entries in localization tools',
    ],
    tags: ['$extends:table', 'lookup', 'key-value', 'vocabulary', 'taxonomy', 'glossary', 'lexicon', 'mapping'],
    categories: ['$extends:table', 'development'],
  },
  'tables-dictionary': {
    '$schema': '../icon.schema.json',
    contributors: ['colebemis', 'zenoamaro', 'ericfennis', 'csandman', 'mittalyashu', 'danielbayley', 'karsa-mistmere', 'jguddas', 'michaelsogos'],
    'use-cases': [
      'Managing multiple lookup tables in reference-data settings',
      'Browsing collections of dictionary or taxonomy tables',
    ],
    tags: ['$extends:table', 'multiple', 'copy', 'lookup', 'vocabulary', 'taxonomy', 'glossary'],
    categories: ['$extends:table', 'development'],
  },
  'sequence-numeric-right': {
    '$schema': '../icon.schema.json',
    contributors: ['samuelalake', 'michaelsogos'],
    'use-cases': [
      'Configuring auto-increment numbering in form builders',
      'Displaying ordered numeric progressions in data interfaces',
    ],
    tags: ['$group:digit', '$group:direction-right', 'increment', 'counter', 'progression', 'numbering', 'enumeration', 'indexing'],
    categories: ['letters-digits', 'layout'],
  },
  'folder-box': {
    '$schema': '../icon.schema.json',
    contributors: ['michaelsogos', 'colebemis', 'csandman', 'ericfennis', 'karsa-mistmere', 'wojtekmaj'],
    'use-cases': [
      'Browsing directories that contain 3D model assets',
      'Managing collections of packaged project resources',
      'Identifying archives of printable or manufacturable 3D assets',
      'Organizing downloadable asset packs',
    ],
    tags: ['$extends:folder', 'cube', '3d', 'model', 'asset', 'object', 'package', 'archive', 'isometric', 'cad', 'blueprint'],
    categories: ['$extends:folder', 'design', 'development'],
  },
};
