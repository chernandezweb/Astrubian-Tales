// Friends presence wiring (N20). Cross-references the social `friends` list
// with the existing `subscribeMultiplayer` presence list to compute who's
// online, where they are, and what they're doing.

import type { FriendRow } from './Social';
import type { NetworkPlayer } from './Multiplayer';

export interface FriendPresenceEntry {
  friendId: string;
  friendName: string;
  online: boolean;
  online_player?: NetworkPlayer;
}

/** Build a presence-augmented friends list. */
export const buildFriendPresence = (
  friends: FriendRow[],
  selfId: string,
  online: NetworkPlayer[],
  nameForId: (id: string) => string
): FriendPresenceEntry[] => {
  return friends
    .filter(f => f.user_id === selfId || f.friend_id === selfId)
    .map(f => {
      const otherId = f.user_id === selfId ? f.friend_id : f.user_id;
      const otherName = nameForId(otherId);
      const onlinePlayer = online.find(p => p.id === otherId);
      return {
        friendId: otherId,
        friendName: otherName,
        online: !!onlinePlayer,
        online_player: onlinePlayer,
      };
    });
};

/** Sort friends list: online first, then alphabetic. */
export const sortFriendsByPresence = (
  list: FriendPresenceEntry[]
): FriendPresenceEntry[] => {
  return [...list].sort((a, b) => {
    if (a.online !== b.online) return a.online ? -1 : 1;
    return a.friendName.localeCompare(b.friendName);
  });
};
