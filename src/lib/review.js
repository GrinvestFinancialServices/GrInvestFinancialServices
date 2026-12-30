import { choices, hasPrivateNumber, manyLines, oneLine } from "./enquiry";

// Review form rules, shared by the form, the server and the admin panel.
export const reviewLimits = { name: 60, topic: 40, text: 700, role: 80, story: 4000, photo: 3 * 1024 * 1024 };
export const reviewTopics = ["Mutual Funds & SIP", "Wealth Management", "Financial Planning", "Retirement Planning", "Child Future Planning", "Life Insurance", "Health Insurance", "Motor Insurance", "Corporate Solutions"];

export const topicsFor = (offer) => choices(reviewTopics, offer, 1);

export function checkReview(src, topics = reviewTopics) {
  const data = { name: oneLine(src.name), topic: oneLine(src.topic), rating: Number(src.rating), text: manyLines(src.text), role: oneLine(src.role), story: manyLines(src.story) }, errors = {};
  if (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5) errors.rating = "Please choose 1 to 5 stars.";
  if (data.name.length < 2 || data.name.length > reviewLimits.name) errors.name = "Please enter your name.";
  if (data.topic && !topics.includes(data.topic)) errors.topic = "Please choose a service from the list.";
  if (data.role.length > reviewLimits.role) errors.role = `Please keep it under ${reviewLimits.role} characters.`;
  if (data.story.length > reviewLimits.story) errors.story = `Please keep the story under ${reviewLimits.story} characters.`;
  else if (/https?:|www\.|\S+@\S+\.\S/i.test(data.story) || hasPrivateNumber(data.story)) errors.story = "Please remove links, email addresses and private numbers from the story.";
  if (data.text.length < 10) errors.text = "Please write at least 10 characters.";
  else if (data.text.length > reviewLimits.text) errors.text = `Please keep it under ${reviewLimits.text} characters.`;
  else if (/https?:|www\.|\S+@\S+\.\S/i.test(data.text)) errors.text = "Please remove links and email addresses.";
  else if (hasPrivateNumber(data.text) || /(?:\d[\s-]?){10,}/.test(data.text)) errors.text = "Please remove phone, PAN, Aadhaar and other private numbers.";
  return { data, errors };
}
