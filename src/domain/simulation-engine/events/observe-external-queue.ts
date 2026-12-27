import { Event } from "./event";

export class ObserveExternalQueue extends Event {
    processEvent(): void {
        const externalQueueSize: number = this.cafeteria.getSizeOfExternalQueue();
        this.machine.getObservator().observerExternalQueueSize(this.getTimeStamp(), externalQueueSize);
    }
}