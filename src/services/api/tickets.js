import { http, request } from "./client";
 
export const ticketsApi = {
  findSimilar: (data) =>
    n8nRequest("/webhook/report/which-ticket", data),

  createFromReport: (data) =>
    n8nRequest("/webhook/ticket/create-from-report", data),

  create: (data) =>
    request(http.post("ticket", data), "Failed to create ticket."),

  myTickets: () =>
    request(http.get("my-tickets"), "Failed to load tickets."),
};

export const reportsApi = { 
  create: (data) =>
    request(http.post("report", data), "Failed to create report."),
}; 
