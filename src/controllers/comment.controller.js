import { ApiResponse } from "../utils/ApiResponse.js";
import { listComments, addComment } from "../services/comment.service.js";

const getComments = async (req, res) => {
  const comments = await listComments(req.params.id, req.user);

  res.status(200).json(new ApiResponse(200, comments, "Comments fetched"));
};

const postComment = async (req, res) => {
  const comment = await addComment(req.params.id, req.user, req.body.body);

  res.status(201).json(new ApiResponse(201, comment, "Comment added"));
};

export { getComments, postComment };
