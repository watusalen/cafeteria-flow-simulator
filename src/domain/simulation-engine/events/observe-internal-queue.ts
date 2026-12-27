import { Event } from "./event";

export class ObserveInternalQueue extends Event {
    processEvent(): void {
        const internalQueueSize : number = this.cafeteria.checkInternalQueueSize();
        this.machine.getObservator().observerInternalQueueSize(this.getTimeStamp(), internalQueueSize);
    }
}