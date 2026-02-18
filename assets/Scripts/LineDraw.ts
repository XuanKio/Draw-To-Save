import { _decorator, Component, Graphics, Node, RigidBody2D, UITransform, Vec2, Vec3, EventTouch, BoxCollider2D, ERigidBody2DType } from 'cc';
import { GameConfig } from './GameConfig';
import { GameManager } from './GameManager';
const { ccclass, property } = _decorator;

@ccclass('LineDraw')
export class LineDraw extends Component {
    @property(Graphics)
    graphics: Graphics = null
    @property(RigidBody2D)
    rb: RigidBody2D = null

    private lastPos: Vec2 = new Vec2()
    private config: GameConfig = null;

    onLoad() {
        this.node.on(Node.EventType.TOUCH_START, this.onTouchStart, this)
        this.node.on(Node.EventType.TOUCH_MOVE, this.onTouchMove, this)
        this.node.on(Node.EventType.TOUCH_END, this.onTouchEnd, this)
        this.rb.type = ERigidBody2DType.Static
    }

    start() {
        this.config = GameConfig.instance;
        if (!this.config) {
            return;
        }

        if (!this.graphics) {
            return;
        }

        this.graphics.lineWidth = this.config.lineWidth;
        this.graphics.lineCap = Graphics.LineCap.ROUND;
        this.graphics.lineJoin = Graphics.LineJoin.ROUND;
    }

    onTouchStart(event: EventTouch) {
        if (!this.graphics || !this.config) {
            return;
        }
        if (this.config.isDrawingComplete) {
            console.warn("⚠️ Chỉ được vẽ 1 lần!");
            return;
        }
        let Pos = event.getUILocation()
        let localPos = this.convertToNodeSpace(Pos)
        this.lastPos = localPos.clone()

        this.graphics.moveTo(localPos.x, localPos.y)
    }

    onTouchMove(event: EventTouch) {
        if (!this.graphics || !this.config) return;
        if (this.config.isDrawingComplete) {
            return;
        }

        if (!GameManager.instance || !GameManager.instance.hasStamina()) {
            return;
        }

        let pos = event.getUILocation();
        let currentPos = this.convertToNodeSpace(pos);
        let dist = Vec2.distance(currentPos, this.lastPos);

        if (dist >= this.config.minPointDistance) {
            const staminaCost = dist * this.config.staminaConsumptionRate;

            if (!GameManager.instance.consumeStamina(staminaCost)) {
                return;
            }
            this.graphics.lineTo(currentPos.x, currentPos.y);
            this.graphics.stroke();

            this.createSegmentCollider(this.lastPos, currentPos);

            this.lastPos = currentPos.clone();
        }
    }

    onTouchEnd(_event: EventTouch) {
        if (!this.config) return;

        if (GameManager.instance) {
            GameManager.instance.onDrawComplete();
        }
    }

    private createSegmentCollider(start: Vec2, end: Vec2) {
        const direction = end.clone().subtract(start);
        const distance = direction.length();
        const angle = Math.atan2(direction.y, direction.x) * (180 / Math.PI);

        const center = start.clone().add(end).multiplyScalar(0.5);

        const collider = this.node.addComponent(BoxCollider2D);
        collider.offset.set(center.x, center.y);
        collider.size.set(distance, this.config.lineWidth);
        collider.friction = this.config.lineFriction;
        collider.density = 1;
        collider.apply();
    }

    convertToNodeSpace(screenPos: Vec2): Vec2 {
        let v3 = this.node.getComponent(UITransform)!.convertToNodeSpaceAR(new Vec3(screenPos.x, screenPos.y, 0));
        return new Vec2(v3.x, v3.y);
    }
}
