const API_URL = 'https://graphql.anilist.co';

export const SEARCH_ANIME_QUERY = `
  query (
    $search: String!
    $page: Int!
    $perPage: Int!
  ) {
    Page(
      page: $page
      perPage: $perPage
    ) {
      pageInfo {
        hasNextPage
      }

      media(
        search: $search
        type: ANIME
      ) {
        id

        title {
          romaji
          english
          native
        }

        coverImage {
          large
        }

        genres
        format
        episodes
        seasonYear
        averageScore
      }
    }
  }
`;

export const DETAILS_QUERY = `
  query ($id: Int!) {
    Media(id: $id, type: ANIME) {
      id

      title {
        romaji
        english
        native
      }

      coverImage {
        extraLarge
        large
      }

      format

      startDate {
        year
        month
        day
      }

      episodes
      genres

      studios {
        nodes {
          name
        }
      }

      description

      tags {
        id
        name
        rank
        isMediaSpoiler
      }
    }
  }
`;

export async function anilistRequest(query, variables = {}, signal) {
  const res = await fetch(API_URL, {
    method: 'POST',

    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },

    body: JSON.stringify({
      query,
      variables,
    }),

    signal,
  });

  const result = await res.json();

  if (!res.ok || result.errors?.length) {
    throw new Error(
      result.errors?.map((error) => error.message).join('; ') ||
        `HTTP error: ${res.status}`
    );
  }

  return result.data;
}
