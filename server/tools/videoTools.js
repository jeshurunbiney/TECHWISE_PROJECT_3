import e from 'express';
import { google } from 'googleapis';

const youtube = google.youtube({
  version: 'v3',
  auth: process.env.YOUTUBE_API_KEY, // Your YouTube API key
});

// async function searchVideos({ query }) {
//   try {
//     if (!query || typeof query !== 'string') {
//       console.warn('invalid or missing query in searchVideos', query);
//       return { error: 'No search query provided.' };
//     }

//     const response = await youtube.search.list({
//       q: query,
//       part: 'snippet',
//       type: 'video',
//       maxResults: 5, // Limit the number of results
//     });

//     const videoResults = response.data.items.map(item => ({
//       id: item.id.videoId,
//       title: item.snippet.title,
//       url: `https://www.youtube.com/watch?v=${item.id.videoId}`
//     }));

//     return { results: videoResults };
//   } catch (error) {
//     return { error: 'Failed to search for videos.' };
//   }
// }
async function searchVideos({ query }) {
  try {
    if (!query || typeof query !== 'string') {
      console.warn('Invalid or missing query in searchVideos:', query);
      return { results: [] };
    }

    const response = await youtube.search.list({
      q: query,
      part: 'snippet',
      type: 'video',
      maxResults: 15,
    });

    const items = response?.data?.items;

    if (!items || items.length === 0) {
      console.warn(`No videos found for query: ${query}`);
      return { results: [] };
    }

    // Map and check each video
    const rawResults = items.map(item => ({
      id: item.id.videoId,
      title: item.snippet.title,
      url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
    }));

    const validatedResults = [];

    for (const video of rawResults) {
      const exists = await checkVideoExists(video.id);
      if (exists) {
        validatedResults.push(video);
      } else {
        console.warn(`Filtered out invalid video: ${video.id}`);
      }
    }

    return { results: validatedResults };
  } catch (error) {
    console.error('searchVideos error:', error?.response?.data || error.message);
    return { results: [] };
  }
}
async function checkVideoExists(videoId) {
  try {
    if (!videoId || typeof videoId !== 'string') return false;

    const response = await youtube.videos.list({
      part: 'status,contentDetails',
      id: videoId,
    });
   const video = response.data.items[0];
   if (!video){
    console.warn('Video not found for ID:', videoId);
    return false;
   }

   const {status,contentDetails} = video;

   //check if video works
   const isPublic = status.privacyStatus === 'public';
   const isEmbeddable = status.embeddable === true;
   const isUploadComplete = status.uploadStatus === 'processed';
   const restricted = video.contentDetails.regionRestriction;

   if (!isPublic || !isEmbeddable || !isUploadComplete || restricted) {
    console.warn('Video is not public or embeddable:', videoId);
    return false;
   }
   return true;

  } catch (error) {
    return false;
  }
}

export { searchVideos};