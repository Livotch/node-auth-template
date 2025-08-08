export function msToSec(ms: number) {
  return ms / 1000;
}

export function msToMin(ms: number) {
  return msToSec(ms) / 60;
}


export function dateLessThanXMinutesAgo(start: Date, end: Date, minutes: number) {
    const ms1 = start.getTime();
    const ms2 = end.getTime();
    //This checks if the difference is less than X minutes
    if (msToMin((ms1 - ms2)) < minutes) {
        return true;
    }
    return false;
}