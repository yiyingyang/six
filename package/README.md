# iching-divination

易经占卜算法实现（铜钱法）

## 安装

```bash
npm install iching-divination
```

## 使用

```typescript
import { performDivination } from 'iching-divination';

// 随机起卦
const result = performDivination();

console.log('本卦:', result.originalHex.chinese);
console.log('卦辞:', result.interpretation.primary);

if (result.changedHex) {
  console.log('变卦:', result.changedHex.chinese);
  console.log('变爻位置:', result.changingLines);
}
```

## API

### `performDivination()`
随机起卦，返回占卜结果

### `performManualDivination(values)`
手动指定6个爻值（从下往上），用于测试
- `values`: `[6|7|8|9, 6|7|8|9, 6|7|8|9, 6|7|8|9, 6|7|8|9, 6|7|8|9]`

## License

MIT
