/**
 * Greedy best-fit classroom assignment. Runs across ALL sessions (every
 * department + the shared pool) at once because rooms are a shared resource.
 *
 * For each session (largest enrollment first) it picks the smallest room whose
 * capacity fits and that is free at that day/time. This mirrors what the
 * backend room-assignment module will do; swap in the real solver server-side.
 */
import type { Course } from '@/app/data/mockData';
import type { Room } from '@/app/features/reservations/types/reservationTypes';

const DAY_INDEX: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4 };

export interface RoomAssignResult {
  courses: Course[];
  assigned: number;
  unassigned: number;
  noSuitableRoom: number;
  allSuitableRoomsBusy: number;
}

/** enrollment: session code ("BİL101-1") → enrolled count (overrides the session's own count).
 *  preOccupied: sessions that already hold a room (e.g. departments assigned in an
 *  earlier pass). Their rooms are seeded as busy so a partial, department-by-department
 *  assignment never double-books a room another department already took. */
export function assignRooms(
  allSessions: Course[],
  rooms: Room[],
  enrollment: Record<string, number> = {},
  preOccupied: Course[] = [],
): RoomAssignResult {
  const occ = new Map<string, { day: number; start: number; end: number }[]>();
  const isFree = (room: string, day: number, s: number, e: number) => {
    const list = occ.get(room);
    if (!list) return true;
    return !list.some(o => o.day === day && s < o.end && e > o.start);
  };
  // Seed occupancy with rooms already taken by sessions outside this pass.
  for (const c of preOccupied) {
    if (!c.room || c.room === 'TBA') continue;
    const day = DAY_INDEX[c.day] ?? 0;
    if (!occ.has(c.room)) occ.set(c.room, []);
    occ.get(c.room)!.push({ day, start: parseInt(c.startTime), end: parseInt(c.endTime) });
  }
  const needOf = (c: Course) => {
    const code = c.code.toUpperCase().replace(/\s+/g, '');
    const section = c.sectionNumber ?? 1;
    return enrollment[`${code}-${section}`] ?? enrollment[code] ?? c.studentsEnrolled ?? 0;
  };

  const result = allSessions.map(c => ({ ...c }));
  // Place biggest classes first (harder to fit).
  const order = result.map((c, i) => ({ c, i })).sort((a, b) => needOf(b.c) - needOf(a.c));

  let assigned = 0;
  let unassigned = 0;
  let noSuitableRoom = 0;
  let allSuitableRoomsBusy = 0;
  for (const { c, i } of order) {
    const need = needOf(c);
    const day = DAY_INDEX[c.day] ?? 0;
    const s = parseInt(c.startTime);
    const e = parseInt(c.endTime);
    const suitableRooms = rooms.filter(r =>
      r.capacity >= need
      && (c.type !== 'Lab' || r.type === 'laboratuvar')
    );
    const fittingRooms = suitableRooms.filter(r => isFree(r.roomCode, day, s, e));
    const fits = fittingRooms
      .sort((a, b) => {
        if (c.type !== 'Lab' && a.type !== b.type) {
          return a.type === 'laboratuvar' ? 1 : -1;
        }
        return a.capacity - b.capacity;
      });
    if (fits.length) {
      const room = fits[0];
      result[i].room = room.roomCode;
      result[i].totalCapacity = room.capacity;
      result[i].studentsEnrolled = need;
      if (!occ.has(room.roomCode)) occ.set(room.roomCode, []);
      occ.get(room.roomCode)!.push({ day, start: s, end: e });
      assigned++;
    } else {
      result[i].room = 'TBA';
      result[i].studentsEnrolled = need;
      unassigned++;
      if (suitableRooms.length === 0) noSuitableRoom++;
      else allSuitableRoomsBusy++;
    }
  }
  return { courses: result, assigned, unassigned, noSuitableRoom, allSuitableRoomsBusy };
}
