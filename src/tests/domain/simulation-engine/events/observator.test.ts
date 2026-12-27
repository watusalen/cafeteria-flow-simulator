import { Observator } from "@/domain/simulation-engine/events/observator";

describe("Observator", () => {
  it("retorna médias zeradas (e não NaN) quando não houve observações", () => {
    const observator = new Observator();
    const results = observator.computeResults();
    expect(results.averageWaitTime).toBe(0);
    expect(results.avgInternalQueue).toBe(0);
    expect(results.avgExternalQueue).toBe(0);
  });

  it("calcula o tempo médio de espera sobre os estudantes atendidos", () => {
    const observator = new Observator();
    observator.observeWaitingTime(10);
    observator.observeStudentServed();
    observator.observeWaitingTime(30);
    observator.observeStudentServed();
    expect(observator.computeResults().averageWaitTime).toBe(20);
  });

  it("não acumula valores em dobro se computeResults for chamado duas vezes", () => {
    const observator = new Observator();
    observator.observerInternalQueueSize(1, 2);
    observator.observerInternalQueueSize(2, 4);
    const first = observator.computeResults().avgInternalQueue;
    const second = observator.computeResults().avgInternalQueue;
    expect(first).toBe(3);
    expect(second).toBe(3);
  });
});
