import { api } from "../../../services/api.js";

const AI_TIMEOUT = 180000;

export async function listStories() {
  const { data } = await api.get("/api/stories");
  return data.stories;
}
export async function createStory(story) {
  const { data } = await api.post("/api/stories", story);
  return data.story;
}
export async function updateStory(id, story) {
  const { data } = await api.put(`/api/stories/${id}`, story);
  return data.story;
}
export async function deleteStory(id) {
  await api.delete(`/api/stories/${id}`);
}
export async function extractStories(reportId) {
  const { data } = await api.post("/api/stories/extract", reportId ? { reportId } : {}, { timeout: AI_TIMEOUT });
  return data.candidates;
}
export async function guideStory(turns) {
  const { data } = await api.post("/api/stories/guide", { turns }, { timeout: AI_TIMEOUT });
  return data;
}
