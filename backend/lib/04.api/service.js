import crypto from 'crypto';

import log from 'cl.jotacalderon.cf.framework/lib/log.js';

import constants from './constants.js';
import repo from '../_repository/_.js';

const logger = log(import.meta.filename);
const { blog } = repo;

const ttl = 900; //15min
let redis = null;
try {
  //redis = require('cl.jotacalderon.cf.framework/lib/redis');
} catch {
  logger.warn('Redis no disponible, caché deshabilitado');
}

export default {
  total: async function (input) {
    try {
      const cacheKey = crypto
        .createHash('md5')
        .update(JSON.stringify(input).toLowerCase())
        .digest('hex');

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) return cached;
      }

      const respuesta = await blog.totalToApi(input.host, input.domain, input.category_name);

      if (redis) {
        redis.set(cacheKey, respuesta, ttl);
      }

      return respuesta;
    } catch (error) {
      logger.error(error);
      throw new Error(constants.error.rest.sitemap + ' ' + constants.error.servicio);
    }
  },
  collection: async function (input) {
    try {
      const cacheKey = crypto
        .createHash('md5')
        .update(JSON.stringify(input).toLowerCase())
        .digest('hex');

      if (redis) {
        const cached = await redis.get(cacheKey);
        if (cached) return cached;
      }

      const respuesta = await blog.getCollectionToAPI(
        input.host,
        input.domain,
        input.category_name,
        input.skip,
        input.sort_field,
        input.sort_type,
        input.archivospublicos
      );

      if (redis) {
        redis.set(cacheKey, respuesta, ttl);
      }

      return respuesta;
    } catch (error) {
      logger.error(error);
      throw new Error(constants.error.rest.collection + ' ' + constants.error.servicio);
    }
  },
};
