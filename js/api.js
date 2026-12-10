import { API_TOKEN, BASE_URL } from "./config.js";

export async function fetchMovies(endpoint) {

    try {

        const response = await fetch(`${BASE_URL}${endpoint}`, {
            method: "GET",
            headers: {
                accept: "application/json",
                Authorization: `Bearer ${API_TOKEN}`
            }
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        return await response.json();

    } catch (error) {

        console.error("Movie API Error:", error);
        return null;

    }
}