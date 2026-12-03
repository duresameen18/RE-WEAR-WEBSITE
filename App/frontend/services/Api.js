import axios from "axios"; // Loads Axios for all HTTP requests to the backend.

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000"; // Sets the configurable backend server address.
const ACCESS_TOKEN_KEY = "rewear.accessToken"; // Names the localStorage entry for the access token.
const apiClient = axios.create({
  baseURL: API_URL, // Applies the backend address to each request made by this client.
}); // Finishes configuring the shared Axios client.

export function getAccessToken() { // Exposes the saved access token to authentication code.
  return window.localStorage.getItem(ACCESS_TOKEN_KEY); // Reads the token from browser storage.
} // Ends the token getter.

export function setAccessToken(token) { // Exposes a helper for saving an access token.
  window.localStorage.setItem(ACCESS_TOKEN_KEY, token); // Persists the token for later requests.
} // Ends the token setter.

export function clearAccessToken() { // Exposes a helper for removing the access token.
  window.localStorage.removeItem(ACCESS_TOKEN_KEY); // Deletes the saved token from the browser.
} // Ends the token clearer.

export async function addProduct(product) { // Creates a product through the product API.
  return sendProductRequest("/add_product", "POST", product); // Sends the product as a POST body.
} // Ends the product creation helper.

export async function getProducts(sellerId) { // Retrieves products, optionally filtered by seller.
  const query = sellerId ? `?sellerId=${encodeURIComponent(sellerId)}` : ""; // Builds a safe seller query.
  return sendProductRequest(`/add_product${query}`, "GET"); // Requests the matching product list.
} // Ends the product listing helper.

export async function updateProduct(product) { // Updates an existing product.
  return sendProductRequest(
    `/add_product/${encodeURIComponent(product.id)}`, // Adds the safely encoded product ID to the URL.
    "PUT", // Selects the HTTP method used for updates.
    product, // Sends the changed product fields.
  ); // Returns the backend response.
} // Ends the product update helper.

export async function deleteProduct(productId) { // Deletes an existing product.
  return sendProductRequest(
    `/add_product/${encodeURIComponent(productId)}`, // Adds the safely encoded product ID to the URL.
    "DELETE", // Selects the HTTP method used for deletion.
  ); // Returns the backend response.
} // Ends the product deletion helper.

export async function registerUser(user) { // Registers a buyer or seller account.
  return sendRequest("/users", "POST", user); // Sends account fields to the users API.
} // Ends the account registration helper.

export async function loginUser(credentials) { // Authenticates a user with their credentials.
  return sendRequest("/users/login", "POST", credentials); // Sends credentials to the login endpoint.
} // Ends the login helper.

export async function getCurrentUser() { // Retrieves the currently authenticated user.
  return sendRequest("/users/me", "GET"); // Requests the current user's profile.
} // Ends the current-user helper.

export async function logoutUser() { // Logs the current user out on the backend.
  return sendRequest("/users/logout", "POST"); // Sends the logout request with the saved token.
} // Ends the logout helper.

export async function changePassword(currentPassword, newPassword) { // Changes the authenticated user's password.
  return sendRequest("/users/change-password", "POST", { currentPassword, newPassword }); // Sends both password values securely over JSON.
} // Ends the password-change helper.

export async function getUsers() { // Retrieves the user list available to an administrator.
  return sendRequest("/users", "GET"); // Requests users from the backend.
} // Ends the user-list helper.

export async function updateUser(userId, changes) { // Updates the selected user's fields.
  return sendRequest(`/users/${encodeURIComponent(userId)}`, "PUT", changes); // Sends the changes to that user's endpoint.
} // Ends the user update helper.

export async function deleteUser(userId) { // Deletes the selected user.
  return sendRequest(`/users/${encodeURIComponent(userId)}`, "DELETE"); // Sends a delete request for that user.
} // Ends the user deletion helper.

export async function addOrder(order) { // Creates a buyer order.
  return sendRequest("/orders", "POST", order); // Sends the order data to the orders API.
} // Ends the order creation helper.

export async function getOrders(buyerId) { // Retrieves orders, optionally filtering by buyer.
  const query = buyerId ? `?buyerId=${encodeURIComponent(buyerId)}` : ""; // Builds a safe buyer query.
  return sendRequest(`/orders${query}`, "GET"); // Requests the matching order list.
} // Ends the order listing helper.

export async function getSellerOrders(sellerId) { // Retrieves orders for one seller.
  return sendRequest(`/orders?sellerId=${encodeURIComponent(sellerId)}`, "GET"); // Sends the seller filter.
} // Ends the seller-order helper.

export async function updateOrder(orderId, changes) { // Updates an order's fields.
  return sendRequest(`/orders/${encodeURIComponent(orderId)}`, "PUT", changes); // Sends changes to that order's endpoint.
} // Ends the order update helper.

export async function deleteOrder(orderId) { // Deletes an order.
  return sendRequest(`/orders/${encodeURIComponent(orderId)}`, "DELETE"); // Sends a delete request for that order.
} // Ends the order deletion helper.

export async function addExchange(exchange) { // Creates an exchange request.
  return sendRequest("/exchanges", "POST", exchange); // Sends exchange data to the exchange API.
} // Ends the exchange creation helper.

export async function getExchanges(buyerId) { // Retrieves exchanges, optionally filtering by buyer.
  const query = buyerId ? `?buyerId=${encodeURIComponent(buyerId)}` : ""; // Builds a safe buyer query.
  return sendRequest(`/exchanges${query}`, "GET"); // Requests the matching exchange list.
} // Ends the exchange listing helper.

export async function updateExchange(exchangeId, changes) { // Updates an exchange request.
  return sendRequest(`/exchanges/${encodeURIComponent(exchangeId)}`, "PUT", changes); // Sends changes to that exchange's endpoint.
} // Ends the exchange update helper.

export async function deleteExchange(exchangeId) { // Deletes an exchange request.
  return sendRequest(`/exchanges/${encodeURIComponent(exchangeId)}`, "DELETE"); // Sends a delete request for that exchange.
} // Ends the exchange deletion helper.

export async function addComplaint(complaint) { // Creates a support complaint.
  return sendRequest("/complaints", "POST", complaint); // Sends complaint details to the complaints API.
} // Ends the complaint creation helper.

export async function getComplaints(userId) { // Retrieves complaints, optionally filtering by user.
  const query = userId ? `?userId=${encodeURIComponent(userId)}` : ""; // Builds a safe user query.
  return sendRequest(`/complaints${query}`, "GET"); // Requests the matching complaint list.
} // Ends the complaint listing helper.

export async function updateComplaint(complaintId, changes) { // Updates a complaint.
  return sendRequest(`/complaints/${encodeURIComponent(complaintId)}`, "PUT", changes); // Sends changes to that complaint's endpoint.
} // Ends the complaint update helper.

export async function deleteComplaint(complaintId) { // Deletes a complaint.
  return sendRequest(`/complaints/${encodeURIComponent(complaintId)}`, "DELETE"); // Sends a delete request for that complaint.
} // Ends the complaint deletion helper.

export async function addCategory(category) { // Creates a product category.
  return sendRequest("/categories", "POST", category); // Sends category data to the categories API.
} // Ends the category creation helper.

export async function getCategories() { // Retrieves all product categories.
  return sendRequest("/categories", "GET"); // Requests the category list.
} // Ends the category listing helper.

export async function updateCategory(categoryId, changes) { // Updates a category.
  return sendRequest(`/categories/${encodeURIComponent(categoryId)}`, "PUT", changes); // Sends changes to that category's endpoint.
} // Ends the category update helper.

export async function deleteCategory(categoryId) { // Deletes a category.
  return sendRequest(`/categories/${encodeURIComponent(categoryId)}`, "DELETE"); // Sends a delete request for that category.
} // Ends the category deletion helper.

async function sendProductRequest(path, method, product) { // Reuses the shared request flow for product endpoints.
  return sendRequest(path, method, product); // Forwards the product request to Axios.
} // Ends the product request wrapper.

async function sendRequest(path, method, data) { // Sends a request and normalizes its response and errors.
  try { // Starts handling both successful and failed HTTP requests.
    const token = getAccessToken(); // Reads the current access token for authentication.
    const response = await apiClient.request({
      url: path, // Chooses the backend endpoint path.
      method, // Chooses the HTTP verb.
      data, // Supplies the JSON request body when present.
      ...(token && { headers: { Authorization: `Bearer ${token}` } }), // Adds the Bearer token when signed in.
    }); // Waits for Axios to complete the request.
    return response.status === 204 ? null : response.data; // Returns null for empty responses, otherwise the response body.
  } catch (requestError) { // Handles request failures raised by Axios or other code.
    if (!axios.isAxiosError(requestError)) throw requestError; // Preserves unexpected non-Axios errors.
    const error = new Error(
      requestError.response?.data?.message || requestError.message || "The request failed.", // Selects the backend message or a useful fallback.
      { cause: requestError }, // Retains the original Axios error for debugging.
    ); // Creates the user-facing API error.
    if (requestError.response) error.status = requestError.response.status; // Preserves the HTTP status for authentication handling.
    throw error; // Propagates the normalized error to the caller.
  } // Ends request error handling.
} // Ends the shared Axios request function.