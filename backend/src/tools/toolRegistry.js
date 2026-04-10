export const jarwisTools = [
  {
    type: 'function',
    function: {
      name: 'open_website',
      description: 'Open a trusted website in the user browser.',
      parameters: {
        type: 'object',
        properties: {
          url: {
            type: 'string',
            description: 'The full URL to open, including https://'
          }
        },
        required: ['url']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'create_file',
      description: 'Create a text file in the assistant workspace.',
      parameters: {
        type: 'object',
        properties: {
          fileName: {
            type: 'string',
            description: 'The file name to create.'
          },
          content: {
            type: 'string',
            description: 'The file content.'
          }
        },
        required: ['fileName', 'content']
      }
    }
  }
];
