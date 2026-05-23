// ============================================================
// RESPONSE HELPERS - Respuestas JSON estandarizadas
// ============================================================

/**
 * Respuesta de éxito
 */
export const successResponse = (res, data, message = 'OK', statusCode = 200) => {
  return res.status(statusCode).json({
    status: 'success',
    message,
    data,
  });
};

/**
 * Respuesta de creación
 */
export const createdResponse = (res, data, message = 'Creado correctamente') => {
  return successResponse(res, data, message, 201);
};

/**
 * Respuesta de lista paginada
 */
export const paginatedResponse = (res, items, total, page, limit) => {
  return res.status(200).json({
    status: 'success',
    data: items,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  });
};

/**
 * Parsea parámetros de paginación del query
 */
export const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

/**
 * Construye filtro de búsqueda simple por texto
 */
export const buildSearchFilter = (search, fields) => {
  if (!search) return {};
  return {
    OR: fields.map((field) => ({
      [field]: { contains: search, mode: 'insensitive' },
    })),
  };
};
