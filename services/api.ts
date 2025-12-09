
import { authService } from './auth.service';
import { postService } from './post.service';
import { messageService } from './message.service';
import { userService } from './user.service';
import { eventService } from './event.service';
import { notificationService } from './notification.service';
import { reportService } from './report.service';
import { circleService } from './circle.service';
import { searchService } from './search.service';
import { adService } from './ad.service';
import { jobService } from './job.service';
import { paymentService } from './payment.service';

// The API Facade
// This aggregates all modular services into a single access point.
export const api = {
  auth: authService,
  posts: postService,
  messages: messageService,
  users: userService,
  events: eventService,
  notifications: notificationService,
  reports: reportService,
  circles: circleService,
  search: searchService,
  ads: adService,
  jobs: jobService,
  payment: paymentService
};
