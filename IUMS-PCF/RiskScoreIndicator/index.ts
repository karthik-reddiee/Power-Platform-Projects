import { IInputs, IOutputs } from "./generated/ManifestTypes";

interface RiskScoreContext {
    parameters: IInputs;
}

export class RiskScoreIndicator {

    private indicator!: HTMLDivElement;

    public init(
        context: RiskScoreContext,
        notifyOutputChanged: () => void,
        state: Record<string, string>,
        container: HTMLDivElement
    ): void {

        this.indicator = document.createElement("div");

        this.indicator.style.padding = "10px 16px";
        this.indicator.style.borderRadius = "8px";
        this.indicator.style.display = "inline-block";
        this.indicator.style.fontWeight = "600";
        this.indicator.style.fontSize = "14px";
        this.indicator.style.textAlign = "center";

        container.appendChild(this.indicator);
    }

    public updateView(context: RiskScoreContext): void {

        const riskValue = context.parameters.riskClassification.raw;

        const classifications: Record<number, {
            label: string;
            background: string;
            color: string;
        }> = {
            100000000: {
                label: "LOW RISK",
                background: "#DFF6E5",
                color: "#107C41"
            },
            100000001: {
                label: "MEDIUM RISK",
                background: "#FFF4CE",
                color: "#8A6100"
            },
            100000002: {
                label: "HIGH RISK",
                background: "#FDE7E9",
                color: "#B42318"
            },
            100000003: {
                label: "UNABLE TO DETERMINE",
                background: "#E8E8E8",
                color: "#505050"
            }
        };

        const classification =
            riskValue !== null
                ? classifications[riskValue]
                : undefined;

        this.indicator.textContent =
            classification?.label ?? "NOT CLASSIFIED";

        this.indicator.style.backgroundColor =
            classification?.background ?? "#F3F2F1";

        this.indicator.style.color =
            classification?.color ?? "#605E5C";
    }

    public getOutputs(): IOutputs {
        return {};
    }

    public destroy(): void {
        this.indicator.remove();
    }
}