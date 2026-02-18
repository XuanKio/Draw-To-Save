import { _decorator, Component, Prefab } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('GameConfig')
export class GameConfig extends Component {
    public static instance: GameConfig = null!;
    // Game Settings
    @property({ group: { name: 'Game Settings' } })
    public survivalTime: number = 5;

    @property({ group: { name: 'Game Settings' } })
    public beeSpawnAmount: number = 20;

    //Bee Settings
    @property({ group: { name: 'Bee Settings' } })
    public beePrefab: Prefab = null!;

    // Line Settings
    @property({ group: { name: 'Line Settings' }, tooltip: 'Độ dày của nét vẽ' })
    public lineWidth: number = 10;

    @property({ group: { name: 'Line Settings' }, tooltip: 'Khoảng cách tối thiểu giữa các điểm (giảm lag)' })
    public minPointDistance: number = 15;

    @property({ group: { name: 'Line Settings' }, tooltip: 'Trọng lực khi nét vẽ rơi xuống' })
    public lineGravity: number = 2;

    @property({ group: { name: 'Line Settings' }, tooltip: 'Độ ma sát (để Chó không bị trượt)' })
    public lineFriction: number = 0.5;

    @property({ group: { name: 'Line Settings' }, tooltip: 'Ngưỡng simplify polygon' })
    public polygonThreshold: number = 3;


    // Stamina Settings
    @property({ group: { name: 'Stamina Settings' }, tooltip: 'Năng lượng tối đa để vẽ' })
    public maxStamina: number = 100;

    @property({ group: { name: 'Stamina Settings' }, tooltip: 'Tiêu hao stamina mỗi pixel vẽ' })
    public staminaConsumptionRate: number = 0.1;

    // Dog Settings
    @property({ group: { name: 'Dog Settings' }, tooltip: 'Trọng lực của chó khi rơi' })
    public dogGravityScale: number = 1;

    // Clock Settings
    @property({ group: { name: 'Clock Settings' }, tooltip: 'Đã vẽ xong chưa' })
    public isDrawingComplete: boolean = false;

    @property({ group: { name: 'Clock Settings' }, tooltip: 'Stamina hiện tại' })
    public currentStamina: number = 0;

    @property({ group: { name: 'Clock Settings' }, tooltip: 'Thời gian còn lại' })
    public remainingTime: number = 0;

    onLoad() {
        GameConfig.instance = this;
    }
}