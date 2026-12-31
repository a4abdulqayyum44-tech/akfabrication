// Entry file for hosts that look for server.js in the main folder. The app itself is in server/src.
import('./server/src/index.js').catch((error) => {
  console.error(error);
  process.exit(1);
});
