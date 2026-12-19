単一スクリプトではなく、UIオーバーレイ・コマンドルーティング・LLMゲートウェイの各層を分離して拡張性とテスト性を高めたモジュール型デスクトップアシスタントです。

### 主な構成・特徴
- CharacterOverlay UI と中央 Orchestrator の状態管理を分離
- kiwipiepy を用いたローカル韓国語意図分類・ルーティング処理
- LLMGateway 抽象化層による Gemini API 連携
