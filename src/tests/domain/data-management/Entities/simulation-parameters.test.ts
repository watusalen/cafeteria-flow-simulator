import { SimulationParameters } from "@/domain/data-management/Entities/simulation-parameters";

describe("SimulationParameters", () => {
  it("cria a instância com os valores informados", () => {
    const parameters = new SimulationParameters(10, 10, 10, 10, 10, 10, 10, 10, "normal");

    expect(parameters.internalQueueLimit).toBe(10);
    expect(parameters.tableLimit).toBe(10);
    expect(parameters.registrationTime).toBe(10);
    expect(parameters.servingTime).toBe(10);
    expect(parameters.tableTime).toBe(10);
    expect(parameters.turnstileLimit).toBe(10);
    expect(parameters.studentCount).toBe(10);
    expect(parameters.serviceInterval).toBe(10);
    expect(parameters.arrivalDistribution).toBe("normal");
  });

  it.each(["normal", "exp", "uniform"] as const)("aceita a distribuição de chegada %s", (distribution) => {
    expect(() => new SimulationParameters(1, 1, 1, 1, 1, 1, 1, 1, distribution)).not.toThrow();
  });

  it("rejeita distribuição de chegada desconhecida", () => {
    expect(() => new SimulationParameters(1, 1, 1, 1, 1, 1, 1, 1, "log" as unknown as "normal")).toThrow(
      "Distribuição de chegada inválida"
    );
  });

  it("rejeita valores não positivos", () => {
    expect(() => new SimulationParameters(0, 1, 1, 1, 1, 1, 1, 1, "normal")).toThrow(
      "internalQueueLimit (LFI) deve ser um número maior que 0"
    );
  });
});
