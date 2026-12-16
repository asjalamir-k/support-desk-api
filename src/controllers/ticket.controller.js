import { ApiResponse } from "../utils/ApiResponse.js";
import {
  createTicket,
  listTicketsForUser,
  getTicketForUser,
  replaceTicket,
  updateTicketStatus,
  assignTicket,
} from "../services/ticket.service.js";

const createNewTicket = async (req, res) => {
  const ticket = await createTicket({ ...req.body, customerId: req.user.id });

  res.status(201).json(new ApiResponse(201, ticket, "Ticket created"));
};

const getTickets = async (req, res) => {
  const tickets = await listTicketsForUser(req.user);

  res.status(200).json(new ApiResponse(200, tickets, "Tickets fetched"));
};

const getTicket = async (req, res) => {
  const ticket = await getTicketForUser(req.params.id, req.user);

  res.status(200).json(new ApiResponse(200, ticket, "Ticket fetched"));
};

const putTicket = async (req, res) => {
  const ticket = await replaceTicket(req.params.id, req.user, req.body);

  res.status(200).json(new ApiResponse(200, ticket, "Ticket updated"));
};

const patchTicketStatus = async (req, res) => {
  const ticket = await updateTicketStatus(
    req.params.id,
    req.user,
    req.body.status
  );

  res.status(200).json(new ApiResponse(200, ticket, "Ticket status updated"));
};

const assignTicketToAgent = async (req, res) => {
  const ticket = await assignTicket(req.params.id, req.user, req.body.agentId);

  res.status(200).json(new ApiResponse(200, ticket, "Ticket assigned"));
};

export {
  createNewTicket,
  getTickets,
  getTicket,
  putTicket,
  patchTicketStatus,
  assignTicketToAgent,
};
