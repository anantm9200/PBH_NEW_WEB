import { useState, useEffect } from 'react';
import { sanityClient } from './sanityClient';

// Shared across all useSanity() call sites so repeated mounts of the same
// query (e.g. site settings, nav data) reuse an in-flight/cached fetch
// instead of re-hitting the network.
const requestCache = new Map();

const requestKey = (query, params = {}) => query + JSON.stringify(params);

function getBuildSnapshot(query, params) {
  if (typeof window === 'undefined' || !window.__PBH_SANITY__) return { found: false };
  const key = requestKey(query, params);
  return Object.prototype.hasOwnProperty.call(window.__PBH_SANITY__, key)
    ? { found: true, data: window.__PBH_SANITY__[key] }
    : { found: false };
}

function fetchCached(query, params) {
  const key = requestKey(query, params);
  if (!requestCache.has(key)) {
    const promise = sanityClient.fetch(query, params).catch((err) => {
      requestCache.delete(key);
      throw err;
    });
    requestCache.set(key, promise);
  }
  return requestCache.get(key);
}

export function useSanity(query, fallbackData = null, params = {}) {
  const snapshot = getBuildSnapshot(query, params);
  const [data, setData] = useState(() => snapshot.found ? snapshot.data : fallbackData);
  const [loading, setLoading] = useState(() => !snapshot.found);
  const [error, setError] = useState(null);

  useEffect(() => {
    const built = getBuildSnapshot(query, params);
    if (built.found) {
      setData(built.data);
      setLoading(false);
      return undefined;
    }
    let isMounted = true;

    async function fetchData() {
      try {
        const result = await fetchCached(query, params);
        if (isMounted) {
          if (result && (Array.isArray(result) ? result.length > 0 : Object.keys(result).length > 0)) {
            let finalResult = result;
            if (Array.isArray(result) && result.length > 0 && result[0] && result[0]._id) {
              const docMap = new Map();
              result.forEach(doc => {
                if (!doc || !doc._id) return;
                const isDraft = doc._id.startsWith('drafts.');
                const originalId = isDraft ? doc._id.replace('drafts.', '') : doc._id;
                
                if (isDraft) {
                  docMap.set(originalId, doc);
                } else if (!docMap.has(originalId)) {
                  docMap.set(originalId, doc);
                }
              });
              
              finalResult = result.filter(doc => {
                if (!doc || !doc._id) return true;
                const isDraft = doc._id.startsWith('drafts.');
                const originalId = isDraft ? doc._id.replace('drafts.', '') : doc._id;
                return docMap.get(originalId)._id === doc._id;
              });
            }
            setData(finalResult);
          } else {
            console.warn('Sanity returned empty or null. Using fallback data.');
            setData(fallbackData);
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error('Sanity fetch error:', err);
          setError(err);
          setData(fallbackData);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [query, JSON.stringify(params)]);

  return { data, loading, error };
}
