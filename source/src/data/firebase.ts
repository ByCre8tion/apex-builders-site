/* Firebase web config for live site edit mode. These values are public by design (they identify the project,
   they do not grant access); Firestore rules in /firebase/firestore.rules decide who can write.
   Empty apiKey = edit mode on the live site stays off and the site reads content.json only. */
export const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  appId: '',
};

/* Google accounts that can edit the live site. Must match the list in firebase/firestore.rules */
export const editors = ['contact@bycre8tive.com'];
