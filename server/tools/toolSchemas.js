export const searchVideosTool = {
  name: 'search_videos',
  description: 'Searches for videos on YouTube based on a user query.',
  parameters: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'The search query for videos, e.g., "top 10 science videos".',
      },
    },
    required: ['query'],
  },
    // handler: async (params) => {
    //     const { query } = params;
    //     return await searchVideos(query);
    // },
};

// export const checkVideoExistsTool = {
//   name: 'check_video_exists',
//   description: 'Checks if a video exists on a platform like YouTube based on its ID.',
//   parameters: {
//     type: 'object',
//     properties: {
//       videoId: {
//         type: 'string',
//         description: 'The ID of the video to check.',
//       },
//     },
//     required: ['videoId'],
//   },
//     // handler: async (params) => {
//     //     const { videoId } = params;
//     //     return await checkVideoExists(videoId);
//     // },
// };