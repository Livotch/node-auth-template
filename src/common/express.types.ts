import type { Request, Response } from 'express';

/**
 * Interface that defines an Express request object
 * where only the route parameters (req.params) are strongly typed.
 * All other generic parameters are typed as empty objects ({}),
 * which keeps them safe yet intentionally untyped.
 */
interface BaseRequestParams<TParams> extends Request<TParams, {}, {}, {}> {}

/**
 * Interface that defines an Express request object
 * where only the request body (req.body) is strongly typed.
 * Useful for endpoints that process structured POST or PUT payloads.
 */
interface BaseRequestBody<TBody> extends Request<{}, {}, TBody, {}> {}

/**
 * Interface that defines an Express request object
 * where only the query parameters (req.query) are strongly typed.
 * Ideal for endpoints that accept filters, pagination, or flags via query strings.
 */
interface BaseRequestQuery<TQuery> extends Request<{}, {}, {}, TQuery> {}

/**
 * Interface that defines an Express request object
 * where both route parameters (req.params) and request body (req.body) are strongly typed.
 * Great for scenarios like `PUT /users/:id` where both ID and payload matter.
 */
interface BaseRequestBodyParams<TBody, TParams> extends Request<TParams, {}, TBody, {}> {}

/**
 * Interface that defines an Express request object
 * where both request body (req.body) and query parameters (req.query) are strongly typed.
 * Useful for cases like `POST /products?notify=true`, where you send body data and use query flags.
 */
interface BaseRequestBodyQuery<TBody, TQuery> extends Request<{}, {}, TBody, TQuery> {}

/**
 * Interface that defines an Express response object
 * with a strongly typed response body (res.send).
 * Helps ensure consistent response formatting across routes.
 */
interface BaseResponseBody<T> extends Response<T> {}

/**
 * Exported type aliases that map to the above interfaces for use in route handlers.
 * This separation keeps them semantically clean and easy to refactor.
 */

// Define a type alias called RequestBody<T>, which represents an Express request object
// where only the request body (req.body) is strongly typed.
// The generic parameters passed to express.Request are:
// - {} for route parameters (req.params): this means no parameters are expected from the URL path.
// - {} for the response body type (res.send): we aren't typing the response output here.
// - T for the request body (req.body): this is the actual payload you're validating or working with.
export type RequestBody<T> = BaseRequestBody<T>;


// Define a type alias called RequestParams<T>, representing an Express request object
// where only the route parameters (req.params) are strongly typed.
// The generic parameter passed to express.Request is:
// - T for route parameters (req.params): this defines the expected structure of URL path variables.
// Other parts of the request like body, query, and response are left untyped and default to 'any'.
export type RequestParams<T> = BaseRequestParams<T>;

// Define a type alias called RequestQuery<T>, which represents an Express request object
// where only the query parameters (req.query) are strongly typed.
// The generic parameters passed to express.Request are:
// - {} for route parameters (req.params): this means no parameters are expected from the URL path.
// - {} for the response body type (res.send): we aren't typing the response output here.
// - {} for the request body (req.body): left untyped since this alias focuses on query parameters.
// - T for the query parameters (req.query): this defines the expected structure of the query string.
export type RequestQuery<T> = BaseRequestQuery<T>;

// Define a type alias called RequestBodyParams<TBody, TParams>, which represents an Express request object
// where both the request body (req.body) and route parameters (req.params) are strongly typed.
// The generic parameters passed to express.Request are:
// - TParams for route parameters (req.params): defines the expected structure of path parameters.
// - {} for the response body type (res.send): we aren't typing the response output here.
// - TBody for the request body (req.body): defines the expected structure of the request payload.
export type RequestBodyParams<TBody, TParams> = BaseRequestBodyParams<TBody, TParams>;

// Define a type alias called RequestBodyQuery<TBody, TQuery>, which represents an Express request object
// where both the request body (req.body) and query parameters (req.query) are strongly typed.
// The generic parameters passed to express.Request are:
// - {} for route parameters (req.params): no route parameters are expected from the URL path.
// - {} for the response body type (res.send): we aren't typing the response output here.
// - TBody for the request body (req.body): defines the expected structure of the payload sent by the client.
// - TQuery for the query parameters (req.query): defines the expected structure of the query string.
export type RequestBodyQuery<TBody, TQuery> = BaseRequestBodyQuery<TBody, TQuery>;

// Define a type alias called ResponseBody<T>, which represents an Express response object
// where the response body (res.send) is strongly typed.
// The generic parameter passed to express.Response is:
// - T for the response body type (res.send): defines the expected structure of the data sent back to the client.
export type ResponseBody<T> = BaseResponseBody<T>;
