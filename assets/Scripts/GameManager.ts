import { _decorator, Component, Vec3, Node, RigidBody2D, ERigidBody2DType, Sprite, Label, tween } from 'cc';
import { GameConfig } from './GameConfig';
const { ccclass, property } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {
    // Singleton pattern
    public static instance: GameManager = null!;

    @property(Node)
    dogNode: Node = null!;

    @property(RigidBody2D)
    dogRigidBody: RigidBody2D = null!;

    @property(Sprite)
    staminaFillBar: Sprite = null!;

    @property(Node)
    nodeToActivate: Node = null!;

    //Clock
    @property(Node)
    clockNode: Node = null!;

    @property(Label)
    clockLabel: Label = null!;

    onLoad() {
        GameManager.instance = this;

        if (this.dogRigidBody) {
            this.dogRigidBody.type = ERigidBody2DType.Static;
        }

        if (this.nodeToActivate) {
            this.nodeToActivate.active = false;
        }

        if (this.clockNode) {
            this.clockNode.active = false;
        }
    }

    start() {
        this.initStamina();
    }


    private initStamina() {
        const config = GameConfig.instance;
        if (!config) {
            return;
        }
        config.currentStamina = config.maxStamina;
        this.updateStaminaUI();
    }


    public consumeStamina(amount: number): boolean {
        const config = GameConfig.instance;
        if (!config || config.currentStamina <= 0) {
            return false;
        }
        config.currentStamina = Math.max(0, config.currentStamina - amount);
        this.updateStaminaUI();
        return true;
    }


    public hasStamina(): boolean {
        const config = GameConfig.instance;
        return config ? config.currentStamina > 0 : false;
    }

    private updateStaminaUI() {
        if (!this.staminaFillBar) return;

        const config = GameConfig.instance;
        if (!config) return;

        this.staminaFillBar.fillRange = config.currentStamina / config.maxStamina;
    }

    public onDrawComplete() {
        const config = GameConfig.instance;
        if (!config) return;

        if (config.isDrawingComplete) {
            return;
        }

        config.isDrawingComplete = true;
        if (this.nodeToActivate) {
            this.nodeToActivate.active = true;
        }

        this.activateDog();
        this.startCountdown();
    }

    private activateDog() {
        if (!this.dogRigidBody) {
            return;
        }

        const config = GameConfig.instance;
        if (!config) {
            console.error("⚠️ Thiếu GameConfig!");
            return;
        }

        this.dogRigidBody.type = ERigidBody2DType.Dynamic;
        this.dogRigidBody.gravityScale = config.dogGravityScale;
    }

    public resetGame() {
        const config = GameConfig.instance;
        if (!config) return;

        config.isDrawingComplete = false;

        if (this.dogRigidBody) {
            this.dogRigidBody.type = ERigidBody2DType.Static;
        }
        this.initStamina();
    }

    public startCountdown() {
        const config = GameConfig.instance;
        if (!config || !this.clockNode || !this.clockLabel) {
            return;
        }
        config.remainingTime = config.survivalTime;
        this.clockNode.active = true;
        this.updateCountdownLabel();
        this.schedule(this.onTick, 1);
    }

    private onTick() {
        const config = GameConfig.instance;
        if (!config) return;

        config.remainingTime--;
        this.updateCountdownLabel();
        this.shakeEffect(this.clockLabel.node);

        if (config.remainingTime <= 0) {
            this.unschedule(this.onTick);
            this.onLevelWin();
        }
    }

    private updateCountdownLabel() {
        const config = GameConfig.instance;
        if (this.clockLabel && config) {
            this.clockLabel.string = config.remainingTime.toString();
        }
    }

    private shakeEffect(targetNode: Node) {
        targetNode.setScale(new Vec3(1, 1, 1));

        tween(targetNode)
            .to(0.05, { scale: new Vec3(1.2, 1.2, 1) }) // Phóng to nhanh
            .to(0.05, { angle: 5 })
            .to(0.05, { angle: -5 })
            .to(0.05, { angle: 0, scale: new Vec3(1, 1, 1) }) // Trở về bình thường
            .start();
    }

    private onLevelWin() {
        console.log("🏆 CHIẾN THẮNG! Bạn đã bảo vệ được chú chó!");
    }
}
