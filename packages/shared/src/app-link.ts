// DEC-45 (CR-32): the links the app opens itself (invite, channel, message, task) live on the demo
// server's own name; production would be nezfocus.app. app.config.ts repeats it for App Links.
export const APP_LINK_HOST = 'nezfocus.campusgig.tech';
export const APP_LINK_ORIGIN = `https://${APP_LINK_HOST}`;
