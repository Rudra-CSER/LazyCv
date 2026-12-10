const express = require("express");
const authMiddleware = require("../middleware/auth.middleware");
const story = require("../controllers/story.controller");

const storyRouter = express.Router();
storyRouter.use(authMiddleware.authUser);

/** Feature 7: story bank */
storyRouter.get("/", story.listStoriesController);
storyRouter.post("/", story.createStoryController);
storyRouter.post("/extract", story.extractStoriesController);
storyRouter.post("/guide", story.guideStoryController);
storyRouter.put("/:storyId", story.updateStoryController);
storyRouter.delete("/:storyId", story.deleteStoryController);

module.exports = storyRouter;
