import { adminService } from './admin.service';
import { authService } from './auth.service';
import { circleService } from './circle.service';
import { eventService } from './event.service';
import { messageService } from './message.service';
import { notificationService } from './notification.service';
import { postService } from './post.service';
import { searchService } from './search.service';
import { userService } from './user.service';

/** Every call the app can make to the backend, in one place. */
export const api = {
  admin: adminService, auth: authService, circles: circleService, events: eventService, messages: messageService,
  notifications: notificationService, posts: postService, search: searchService, users: userService,
};
