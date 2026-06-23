/* ============================================
   食用手册 - Food Manual
   核心 JavaScript 逻辑
   ============================================ */

// ============ DOM Ready ============
document.addEventListener('DOMContentLoaded', () => {
  initChipGroups();
  initChipAddButtons();
  initDifficultyGroup();
  loadRecipeList();
  loadPopularSearches();
  loadLowcalList();
  loadProfileStats();
  loadProfileView();
});

// ============ Toast 提示 ============
function showToast(message, duration = 2000) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ============ Chip 选择逻辑 ============
function initChipGroups() {
  const groups = ['vegetableGroup', 'meatGroup', 'stapleGroup', 'toolGroup'];
  groups.forEach(groupId => {
    const group = document.getElementById(groupId);
    if (!group) return;
    group.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      // 不处理删除按钮的点击
      if (e.target.closest('.chip-remove')) return;
      chip.classList.toggle('selected');
    });
  });
}

// ============ 自定义食材输入（+ 号按钮）============
function initChipAddButtons() {
  const groups = [
    { id: 'vegetableGroup', emoji: '🥬', placeholder: '输入蔬菜名…' },
    { id: 'meatGroup', emoji: '🥩', placeholder: '输入肉类名…' },
    { id: 'stapleGroup', emoji: '🍚', placeholder: '输入主食名…' },
    { id: 'toolGroup', emoji: '🍳', placeholder: '输入厨具名…' },
  ];

  groups.forEach(({ id, emoji, placeholder }) => {
    const group = document.getElementById(id);
    if (!group) return;
    // 先移除旧的 add 按钮
    const oldAdd = group.querySelector('.chip-add');
    if (oldAdd) oldAdd.remove();

    const addBtn = document.createElement('span');
    addBtn.className = 'chip-add';
    addBtn.textContent = '+';
    addBtn.title = '添加自定义选项';
    group.appendChild(addBtn);

    addBtn.addEventListener('click', () => {
      // 替换 + 为输入框
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'chip-add-input';
      input.placeholder = placeholder;
      addBtn.replaceWith(input);
      input.focus();

      const finish = () => {
        const val = input.value.trim();
        if (val) {
          const chip = document.createElement('span');
          chip.className = 'chip custom selected';
          chip.dataset.value = val;
          chip.dataset.emoji = emoji;
          chip.dataset.custom = 'true';
          chip.innerHTML = `${emoji} ${val}<span class="chip-remove" title="移除">×</span>`;
          // 删除功能
          chip.querySelector('.chip-remove').addEventListener('click', (ev) => {
            ev.stopPropagation();
            chip.remove();
          });
          input.replaceWith(chip);
          // 重新添加 + 按钮
          ensureAddButton(group);
        } else {
          input.replaceWith(addBtn);
        }
      };

      input.addEventListener('blur', finish);
      input.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') { ev.preventDefault(); input.blur(); }
        if (ev.key === 'Escape') { input.value = ''; input.blur(); }
      });
    });
  });
}

function ensureAddButton(group) {
  const existing = group.querySelector('.chip-add');
  if (!existing) {
    const addBtn = document.createElement('span');
    addBtn.className = 'chip-add';
    addBtn.textContent = '+';
    addBtn.title = '添加自定义选项';
    group.appendChild(addBtn);
    // 重新绑定事件（递归调用 initChipAddButtons 太重，手动绑定）
    addBtn.addEventListener('click', () => {
      // 触发重新初始化
      initChipAddButtons();
    });
  }
}

// ============ 难度选择逻辑 ============
function initDifficultyGroup() {
  const group = document.getElementById('difficultyGroup');
  if (!group) return;
  group.addEventListener('click', (e) => {
    const card = e.target.closest('.difficulty-card');
    if (!card) return;
    group.querySelectorAll('.difficulty-card').forEach(c => {
      c.classList.remove('selected', 'easy', 'hard', 'hell');
    });
    card.classList.add('selected');
    const diff = card.dataset.diff;
    if (diff === 'easy') card.classList.add('easy');
    if (diff === 'hard') card.classList.add('hard');
    if (diff === 'hell') card.classList.add('hell');
  });
}

// ============ 获取选中的值 ============
function getSelectedValues(groupId) {
  const group = document.getElementById(groupId);
  if (!group) return [];
  const chips = group.querySelectorAll('.chip.selected');
  return Array.from(chips).map(c => c.dataset.value);
}

function getSelectedDifficulty() {
  const group = document.getElementById('difficultyGroup');
  if (!group) return null;
  const selected = group.querySelector('.difficulty-card.selected');
  return selected ? selected.dataset.value : null;
}

// ============ 菜谱数据库（新分类）============
// ============ 菜谱数据库（100道）============
const RECIPE_DB = [
  // ===== 早餐 (16道) =====
  { id: 1, name: '鸡蛋饼', emoji: '🥞', category: '早餐', tags: ['早餐', '快手'], imgClass: 'mix', desc: '松软可口，5分钟搞定营养早餐', time: '5分钟', cal: '约200千卡', difficulty: '创造模式', ingredients: ['鸡蛋'], tools: ['炒锅'], steps: ['鸡蛋打散，加面粉、水、盐搅成面糊。', '加入葱花、火腿丁拌匀。', '平底锅刷油，倒入面糊摊平。', '小火煎至两面金黄即可。'], tips: '面糊稀一点饼更薄更脆，稠一点更厚实。' },
  { id: 2, name: '小米南瓜粥', emoji: '🎃', category: '早餐', tags: ['早餐', '粥', '低卡'], imgClass: 'veg', desc: '暖胃养人，老人小孩都爱喝', time: '30分钟', cal: '约120千卡', difficulty: '创造模式', ingredients: [], tools: ['电饭煲'], steps: ['小米淘洗干净，南瓜去皮切小块。', '锅中加水烧开，放入小米。', '煮15分钟后加入南瓜块。', '继续煮15分钟至粘稠，加少许糖或盐调味。'], tips: '用电饭煲的煮粥功能更方便，不用看火。' },
  { id: 24, name: '葱花蛋饼', emoji: '🧅', category: '早餐', tags: ['早餐', '快手'], imgClass: 'mix', desc: '葱香四溢，配一碗豆浆完美早餐', time: '8分钟', cal: '约220千卡', difficulty: '创造模式', ingredients: ['鸡蛋'], tools: ['炒锅'], steps: ['鸡蛋打散加面粉和水搅成稀糊。', '大把葱花拌入面糊加盐调味。', '平底锅刷油倒入薄薄一层面糊。', '中小火煎至两面金黄出锅切块。'], tips: '葱花越多越香，可以加一点五香粉提味。' },
  { id: 25, name: '皮蛋瘦肉粥', emoji: '🥣', category: '早餐', tags: ['早餐', '粥'], imgClass: 'mix', desc: '绵滑香浓，广东早茶经典粥品', time: '40分钟', cal: '约280千卡', difficulty: '困难模式', ingredients: ['猪肉', '鸡蛋'], tools: ['电饭煲'], steps: ['大米淘洗后加水浸泡30分钟。', '猪肉切丝加料酒盐腌制，皮蛋切小块。', '大米加水大火煮开转小火熬30分钟。', '加入肉丝和皮蛋再煮10分钟。', '加盐白胡椒粉调味撒葱花。'], tips: '熬粥时加几滴油粥更绵滑，皮蛋用线切不粘刀。' },
  { id: 26, name: '豆浆油条', emoji: '🥖', category: '早餐', tags: ['早餐', '经典'], imgClass: 'mix', desc: '中式早餐经典CP，豆浆配油条', time: '20分钟', cal: '约350千卡', difficulty: '困难模式', ingredients: [], tools: ['炒锅'], steps: ['黄豆提前泡发一晚。', '泡好的黄豆加水用豆浆机打浆。', '过滤豆渣后煮沸5分钟。', '面粉加酵母盐小苏打和面醒发。', '切条油炸至金黄蓬松。'], tips: '豆浆一定要煮沸5分钟去除皂苷，否则会拉肚子。' },
  { id: 27, name: '茶叶蛋', emoji: '🥚', category: '早餐', tags: ['早餐', '小吃'], imgClass: 'mix', desc: '茶香四溢蛋白上满是漂亮花纹', time: '40分钟', cal: '约80千卡/个', difficulty: '创造模式', ingredients: ['鸡蛋'], tools: ['炒锅'], steps: ['鸡蛋冷水下锅煮8分钟至全熟。', '捞出用勺子敲出裂纹。', '锅中加茶叶八角桂皮生抽老抽盐和水。', '放入鸡蛋煮开后转小火煮20分钟。', '关火浸泡2小时以上入味。'], tips: '裂纹要均匀但不要敲碎蛋壳，浸泡时间越长越入味。' },
  { id: 28, name: '煎饼果子', emoji: '🌯', category: '早餐', tags: ['早餐', '小吃', '天津'], imgClass: 'mix', desc: '天津风味薄脆夹心，街头早餐之王', time: '15分钟', cal: '约380千卡', difficulty: '困难模式', ingredients: ['鸡蛋'], tools: ['炒锅'], steps: ['绿豆面加水和成稀糊。', '平底锅烧热舀一勺面糊用刮板刮薄。', '打一个鸡蛋在上面摊开。', '撒葱花芝麻翻面。', '抹甜面酱辣酱放薄脆。', '卷起对折即可。'], tips: '面糊要很稀才能摊薄，刮板没有可以用铲子代替。' },
  { id: 29, name: '糯米饭团', emoji: '🍙', category: '早餐', tags: ['早餐', '管饱'], imgClass: 'mix', desc: '软糯咸香包上油条肉松超满足', time: '40分钟', cal: '约400千卡', difficulty: '创造模式', ingredients: ['米饭'], tools: ['电饭煲'], steps: ['糯米提前浸泡4小时蒸熟。', '铺一层保鲜膜平铺糯米饭。', '放上肉松油条碎榨菜咸蛋黄。', '用保鲜膜卷紧成圆柱状。', '捏紧两端定型后去掉保鲜膜。'], tips: '糯米要蒸得稍微硬一点，太软不好卷。' },
  { id: 30, name: '红糖发糕', emoji: '🍰', category: '早餐', tags: ['早餐', '点心', '蒸'], imgClass: 'veg', desc: '松软香甜不用揉面的懒人面点', time: '40分钟', cal: '约260千卡', difficulty: '创造模式', ingredients: [], tools: ['蒸锅'], steps: ['红糖用温水化开。', '加入面粉和酵母搅成稠面糊。', '盖上保鲜膜发酵30分钟。', '倒入模具中上面放几颗红枣。', '上蒸锅大火蒸20分钟。'], tips: '面糊发酵到两倍大再蒸才够松软。' },
  { id: 31, name: '葱油拌面', emoji: '🍜', category: '早餐', tags: ['早餐', '快手', '上海'], imgClass: 'mix', desc: '葱香浓郁上海经典早点', time: '10分钟', cal: '约300千卡', difficulty: '创造模式', ingredients: ['面条'], tools: ['炒锅'], steps: ['面条煮熟过凉水沥干。', '小葱切段锅中多油小火慢炸。', '炸到葱段金黄焦脆捞出。', '葱油中加入生抽老抽糖搅匀。', '酱汁浇在面上放上炸葱拌匀。'], tips: '炸葱油是小火慢熬的过程大约需要5-8分钟。' },
  { id: 32, name: '牛奶炖蛋', emoji: '🥛', category: '早餐', tags: ['早餐', '甜品', '快手'], imgClass: 'veg', desc: '嫩滑如布丁奶香浓郁的营养早餐', time: '15分钟', cal: '约180千卡', difficulty: '创造模式', ingredients: ['鸡蛋'], tools: ['蒸锅'], steps: ['鸡蛋打散加牛奶搅匀（蛋奶比例1:1.5）。', '过筛去掉泡沫。', '碗上盖保鲜膜扎小孔。', '水开后小火蒸10分钟。'], tips: '牛奶用温的更好混合，全程小火蒸才嫩。' },
  { id: 33, name: '红薯糯米饼', emoji: '🍠', category: '早餐', tags: ['早餐', '点心'], imgClass: 'veg', desc: '外面酥脆里面软糯红薯自带甜味', time: '20分钟', cal: '约240千卡', difficulty: '创造模式', ingredients: ['红薯'], tools: ['炒锅'], steps: ['红薯蒸熟压成泥。', '加入糯米粉揉成面团。', '分成小剂子压扁成饼。', '平底锅少油煎至两面金黄。'], tips: '红薯含水量不同糯米粉分次加揉到不粘手即可。' },
  { id: 34, name: '阳春面', emoji: '🍜', category: '早餐', tags: ['早餐', '快手', '江南'], imgClass: 'veg', desc: '极简食材做出极致鲜美', time: '8分钟', cal: '约250千卡', difficulty: '创造模式', ingredients: ['面条'], tools: ['炒锅'], steps: ['碗中放生抽盐猪油白胡椒粉葱花。', '冲入滚烫的开水。', '面条煮熟捞出放入碗中。', '表面再撒葱花滴几滴香油。'], tips: '猪油是灵魂不可省略，没有的话用香油代替但风味差很多。' },
  { id: 35, name: '灌汤包', emoji: '🥟', category: '早餐', tags: ['早餐', '小吃', '硬菜'], imgClass: 'meat', desc: '皮薄汤多咬一口汤汁四溢', time: '90分钟', cal: '约350千卡', difficulty: '地狱模式', ingredients: ['猪肉'], tools: ['蒸锅'], steps: ['猪皮冻切丁：猪皮煮烂后冷藏凝固。', '猪肉剁碎加调料和皮冻丁拌匀。', '面粉加水和成面团醒发30分钟。', '擀成薄皮包入馅料捏紧封口。', '上蒸锅大火蒸8分钟。'], tips: '皮冻是汤的来源，皮冻和肉馅比例约1:3。' },
  { id: 36, name: '红糖糍粑', emoji: '🍡', category: '早餐', tags: ['早餐', '甜品'], imgClass: 'veg', desc: '外酥里糯裹着红糖和黄豆粉', time: '20分钟', cal: '约300千卡', difficulty: '创造模式', ingredients: [], tools: ['炒锅'], steps: ['糯米粉加温水和成面团。', '搓成长条切段压扁。', '平底锅少油煎至两面金黄。', '红糖加水熬成浓稠糖浆。', '糍粑淋上红糖浆撒黄豆粉。'], tips: '煎糍粑时火不要太大不然外面焦了里面不熟。' },

  // ===== 正餐热菜 (34道) =====
  { id: 3, name: '番茄炒蛋', emoji: '🍅', category: '正餐热菜', tags: ['家常', '快手'], imgClass: 'veg', desc: '国民第一家常菜酸甜可口新手必学', time: '10分钟', cal: '约180千卡', difficulty: '创造模式', ingredients: ['番茄', '鸡蛋'], tools: ['炒锅'], steps: ['番茄洗净切块鸡蛋打散加少许盐。', '热锅凉油倒入蛋液炒至凝固盛出。', '锅中再加油放入番茄块翻炒出汁。', '倒回鸡蛋加盐糖调味翻炒均匀出锅。'], tips: '番茄选熟透的更出汁，加一点点糖能提鲜。' },
  { id: 4, name: '青椒肉丝', emoji: '🫑', category: '正餐热菜', tags: ['家常', '下饭'], imgClass: 'meat', desc: '经典川味家常菜肉丝嫩滑青椒脆爽', time: '15分钟', cal: '约280千卡', difficulty: '创造模式', ingredients: ['青椒', '猪肉'], tools: ['炒锅'], steps: ['猪肉切丝加生抽料酒淀粉腌制10分钟。', '青椒去籽切丝备用。', '热锅多油下肉丝滑炒至变色盛出。', '锅中留底油爆香蒜末下青椒丝翻炒。', '倒回肉丝加生抽蚝油翻炒均匀即可。'], tips: '肉丝腌制时加一点水抓匀，炒出来更嫩。' },
  { id: 5, name: '红烧茄子', emoji: '🍆', category: '正餐热菜', tags: ['家常', '素菜'], imgClass: 'veg', desc: '软糯入味配米饭绝了', time: '20分钟', cal: '约160千卡', difficulty: '创造模式', ingredients: ['茄子'], tools: ['炒锅'], steps: ['茄子切滚刀块撒盐腌制10分钟挤干水分。', '调汁：生抽老抽糖醋淀粉水搅匀。', '锅中多油下茄子煎至表面金黄。', '倒入调好的酱汁翻炒收汁撒葱花出锅。'], tips: '茄子先盐腌能减少吸油口感更好。' },
  { id: 6, name: '土豆炖牛肉', emoji: '🥔', category: '正餐热菜', tags: ['硬菜', '炖菜'], imgClass: 'mix', desc: '软烂入味汤汁浓郁宴客必备', time: '60分钟', cal: '约420千卡', difficulty: '困难模式', ingredients: ['土豆', '牛肉', '胡萝卜'], tools: ['炒锅'], steps: ['牛肉切块焯水去血沫土豆胡萝卜切滚刀块。', '锅中炒糖色下牛肉块翻炒上色。', '加生抽老抽料酒八角桂皮香叶。', '加开水没过牛肉大火烧开转小火炖40分钟。', '加入土豆和胡萝卜继续炖20分钟。', '大火收汁加盐调味出锅。'], tips: '牛肉选牛腩最合适炖出来软烂不柴。' },
  { id: 7, name: '西兰花炒虾仁', emoji: '🥦', category: '正餐热菜', tags: ['家常', '快手', '低卡'], imgClass: 'mix', desc: '鲜香脆嫩营养均衡的快手菜', time: '10分钟', cal: '约150千卡', difficulty: '创造模式', ingredients: ['西兰花', '虾仁'], tools: ['炒锅'], steps: ['西兰花掰小朵焯水1分钟捞出。', '虾仁加料酒盐淀粉腌制。', '热锅少油下虾仁滑炒至变色。', '加入西兰花翻炒加盐蒜末调味出锅。'], tips: '西兰花焯水时加一点盐和油颜色更翠绿。' },
  { id: 8, name: '糖醋排骨', emoji: '🍖', category: '正餐热菜', tags: ['硬菜', '酸甜'], imgClass: 'meat', desc: '酸甜可口气色泽红亮大人小孩都爱', time: '45分钟', cal: '约520千卡', difficulty: '困难模式', ingredients: ['猪肉'], tools: ['炒锅'], steps: ['排骨斩小段冷水下锅焯水捞出。', '调糖醋汁：料酒生抽老抽香醋白糖清水。', '锅中少油下排骨煎至两面金黄。', '倒入糖醋汁大火烧开转小火焖30分钟。', '大火收汁至浓稠撒白芝麻出锅。'], tips: '黄金比例：1料酒 2生抽 3醋 4糖。' },
  { id: 9, name: '麻婆豆腐', emoji: '🫘', category: '正餐热菜', tags: ['家常', '下饭', '麻辣'], imgClass: 'veg', desc: '麻辣鲜香豆腐嫩滑下饭神器', time: '15分钟', cal: '约220千卡', difficulty: '创造模式', ingredients: ['豆腐', '猪肉'], tools: ['炒锅'], steps: ['豆腐切2cm方块加盐水焯2分钟捞出。', '猪肉剁成末豆瓣酱剁细。', '热锅下油炒散肉末加豆瓣酱炒出红油。', '加适量水烧开轻轻放入豆腐。', '小火煮5分钟入味水淀粉勾芡。', '撒花椒粉和葱花出锅。'], tips: '豆腐焯盐水不易碎勾芡分两次更均匀。' },
  { id: 10, name: '清蒸鲈鱼', emoji: '🐟', category: '正餐热菜', tags: ['硬菜', '蒸菜', '低卡'], imgClass: 'meat', desc: '鲜嫩无比原汁原味宴客首选', time: '25分钟', cal: '约200千卡', difficulty: '困难模式', ingredients: ['鱼肉'], tools: ['蒸锅'], steps: ['鱼身划几刀抹盐和料酒腌制10分钟。', '盘中铺姜片葱段放上鱼。', '蒸锅水开后放入大火蒸8-10分钟。', '倒掉盘中蒸出的汤汁。', '铺上葱丝姜丝淋热油激发香味。', '最后淋蒸鱼豉油即可。'], tips: '蒸的时间根据鱼的大小调整一斤左右的鱼8分钟正好。' },
  { id: 11, name: '蒜蓉菠菜', emoji: '🥬', category: '正餐热菜', tags: ['快手', '素菜', '低卡'], imgClass: 'veg', desc: '30秒出锅蒜香浓郁简单健康', time: '5分钟', cal: '约80千卡', difficulty: '创造模式', ingredients: ['菠菜'], tools: ['炒锅'], steps: ['菠菜洗净蒜切末。', '锅中水烧开菠菜焯水10秒捞出。', '热锅少油爆香蒜末。', '放入菠菜快速翻炒加盐调味出锅。'], tips: '菠菜焯水去除草酸时间要短保持脆嫩。' },
  { id: 12, name: '黄瓜炒蛋', emoji: '🥒', category: '正餐热菜', tags: ['快手', '低卡'], imgClass: 'veg', desc: '清爽脆嫩3分钟搞定的快手菜', time: '5分钟', cal: '约130千卡', difficulty: '创造模式', ingredients: ['黄瓜', '鸡蛋'], tools: ['炒锅'], steps: ['黄瓜切片鸡蛋打散加盐。', '热锅下油炒熟鸡蛋盛出。', '锅中下黄瓜片翻炒1分钟。', '倒回鸡蛋加盐调味出锅。'], tips: '黄瓜不要炒太久保持脆爽口感。' },
  { id: 13, name: '地三鲜', emoji: '🥔', category: '正餐热菜', tags: ['家常', '素菜'], imgClass: 'veg', desc: '东北经典素菜土豆茄子青椒的完美组合', time: '25分钟', cal: '约280千卡', difficulty: '困难模式', ingredients: ['土豆', '茄子', '青椒'], tools: ['炒锅'], steps: ['土豆茄子青椒分别切滚刀块。', '土豆和茄子分别过油炸至金黄。', '锅中留底油爆香蒜末。', '放入三种食材加生抽老抽糖翻炒。', '加少许水焖2分钟勾薄芡出锅。'], tips: '茄子先炸再炒不吸油是正宗东北做法。' },
  { id: 14, name: '水煮牛肉', emoji: '🥩', category: '正餐热菜', tags: ['硬菜', '麻辣', '川菜'], imgClass: 'meat', desc: '麻辣鲜香牛肉嫩滑川菜经典大菜', time: '40分钟', cal: '约450千卡', difficulty: '地狱模式', ingredients: ['牛肉', '白菜'], tools: ['炒锅'], steps: ['牛肉逆纹切薄片加蛋清淀粉生抽料酒腌制30分钟。', '白菜焯水垫碗底。', '锅中炒香豆瓣酱和干辣椒花椒。', '加高汤烧开调味后转小火。', '一片片滑入牛肉片变色即捞出。', '铺在白菜上浇汤汁淋上滚烫的辣椒花椒油。'], tips: '牛肉一定要逆纹切腌制时加蛋清更嫩。最后淋油是灵魂！' },
  { id: 15, name: '回锅肉', emoji: '🥓', category: '正餐热菜', tags: ['硬菜', '川菜', '下饭'], imgClass: 'meat', desc: '肥而不腻入口浓香川菜之首', time: '35分钟', cal: '约550千卡', difficulty: '地狱模式', ingredients: ['猪肉', '青椒'], tools: ['炒锅'], steps: ['五花肉整块冷水下锅加姜片料酒煮至八分熟。', '捞出晾凉切成薄片约3mm。', '青椒切片蒜苗切段。', '热锅少油下肉片煸炒至出油卷曲。', '加豆瓣酱炒出红油。', '加青椒蒜苗翻炒加生抽糖调味出锅。'], tips: '肉要煮到筷子能扎透但还有阻力切薄片是成败关键。' },
  { id: 37, name: '宫保鸡丁', emoji: '🍗', category: '正餐热菜', tags: ['硬菜', '川菜', '下饭'], imgClass: 'meat', desc: '糊辣荔枝味花生酥脆鸡丁嫩滑', time: '20分钟', cal: '约350千卡', difficulty: '困难模式', ingredients: ['鸡肉', '黄瓜', '胡萝卜'], tools: ['炒锅'], steps: ['鸡胸肉切丁加生抽料酒淀粉腌制。', '调宫保汁：生抽醋糖水淀粉。', '小火炸香花椒和干辣椒至棕红。', '下鸡丁滑炒至变色加葱姜蒜。', '倒入酱汁大火收汁加花生米翻匀。'], tips: '花生米提前炸好最后放保持酥脆。' },
  { id: 38, name: '鱼香肉丝', emoji: '🐟', category: '正餐热菜', tags: ['家常', '川菜', '下饭'], imgClass: 'meat', desc: '没有鱼的鱼香酸甜微辣超下饭', time: '15分钟', cal: '约300千卡', difficulty: '创造模式', ingredients: ['猪肉', '青椒', '胡萝卜'], tools: ['炒锅'], steps: ['猪肉切丝腌制木耳胡萝卜青椒切丝。', '调鱼香汁：生抽醋糖水淀粉剁椒。', '热锅下肉丝滑炒至变色盛出。', '炒香豆瓣酱和蒜末下蔬菜丝翻炒。', '倒回肉丝淋鱼香汁大火收汁。'], tips: '鱼香汁的灵魂是糖醋比例大约1:1剁椒必不可少。' },
  { id: 39, name: '干煸四季豆', emoji: '🫘', category: '正餐热菜', tags: ['家常', '川菜', '素菜'], imgClass: 'veg', desc: '外皮微焦内里脆嫩干香十足', time: '15分钟', cal: '约180千卡', difficulty: '困难模式', ingredients: [], tools: ['炒锅'], steps: ['四季豆去筋掰段沥干水分。', '锅中多油下四季豆中火煸炒。', '煸至表皮起皱微焦盛出。', '锅中留底油炒香干辣椒花椒蒜末。', '倒回四季豆加盐和少许生抽翻炒。'], tips: '四季豆一定要煸熟生吃有毒。不加水干煸才香。' },
  { id: 40, name: '酸辣土豆丝', emoji: '🥔', category: '正餐热菜', tags: ['家常', '快手', '下饭'], imgClass: 'veg', desc: '酸辣脆爽3块钱一大盘的国民菜', time: '10分钟', cal: '约150千卡', difficulty: '创造模式', ingredients: ['土豆', '青椒'], tools: ['炒锅'], steps: ['土豆切细丝泡水洗去淀粉。', '青椒切丝干辣椒剪段。', '热锅下油爆香干辣椒和花椒。', '沥干的土豆丝下锅大火快炒。', '加醋盐翻炒出锅前再淋一点醋。'], tips: '土豆丝一定要泡水去淀粉才脆醋分两次加更香。' },
  { id: 41, name: '可乐鸡翅', emoji: '🍗', category: '正餐热菜', tags: ['家常', '快手', '小朋友'], imgClass: 'meat', desc: '甜香软烂新手零失败的入门硬菜', time: '25分钟', cal: '约400千卡', difficulty: '创造模式', ingredients: ['鸡肉'], tools: ['炒锅'], steps: ['鸡翅划两刀焯水捞出。', '锅中少油鸡翅煎至两面金黄。', '倒入一罐可乐没过鸡翅。', '加生抽老抽姜片。', '大火烧开转小火焖15分钟。', '大火收汁至浓稠。'], tips: '可乐已经够甜不需要加糖用百事比可口更甜一点。' },
  { id: 42, name: '红烧肉', emoji: '🥓', category: '正餐热菜', tags: ['硬菜', '家常', '下饭'], imgClass: 'meat', desc: '肥而不腻入口即化毛氏红烧肉名不虚传', time: '90分钟', cal: '约600千卡', difficulty: '地狱模式', ingredients: ['猪肉'], tools: ['炒锅'], steps: ['五花肉切方块冷水下锅焯水。', '锅中炒糖色至枣红色。', '下肉块翻炒上色。', '加生抽老抽料酒八角桂皮。', '加开水没过肉大火烧开转小火炖1小时。', '大火收汁至汤汁浓稠裹住每块肉。'], tips: '炒糖色是关键步骤颜色变枣红立刻下肉否则会苦。' },
  { id: 43, name: '锅包肉', emoji: '🥩', category: '正餐热菜', tags: ['硬菜', '东北菜', '酸甜'], imgClass: 'meat', desc: '外酥里嫩酸甜可口东北第一名菜', time: '30分钟', cal: '约450千卡', difficulty: '地狱模式', ingredients: ['猪肉'], tools: ['炒锅'], steps: ['猪里脊切薄片加料酒盐腌制。', '淀粉加水沉淀后倒掉水湿淀粉裹肉片。', '油温六成热一片片下锅炸定型捞出。', '油温升至八成复炸至金黄酥脆。', '白醋糖生抽调汁锅中熬浓。', '下炸好的肉片快速翻匀出锅。'], tips: '淀粉要用土豆淀粉复炸是酥脆的关键。' },
  { id: 44, name: '辣子鸡', emoji: '🌶️', category: '正餐热菜', tags: ['硬菜', '川菜', '麻辣'], imgClass: 'meat', desc: '辣椒里找鸡丁的快乐麻辣酥香', time: '25分钟', cal: '约380千卡', difficulty: '困难模式', ingredients: ['鸡肉'], tools: ['炒锅'], steps: ['鸡腿肉切小丁加料酒生抽淀粉腌制。', '油温七成炸鸡丁至金黄捞出。', '锅中留底油小火炒香干辣椒和花椒。', '下鸡丁翻炒加盐糖白芝麻。', '出锅前淋少许香油。'], tips: '干辣椒要剪段去籽用温水泡5分钟再炒不易焦。' },
  { id: 45, name: '鱼香茄子', emoji: '🍆', category: '正餐热菜', tags: ['家常', '川菜', '素菜'], imgClass: 'veg', desc: '软糯茄子裹着鱼香酱汁米饭杀手', time: '20分钟', cal: '约200千卡', difficulty: '创造模式', ingredients: ['茄子', '猪肉'], tools: ['炒锅'], steps: ['茄子切条盐腌10分钟挤干。', '调鱼香汁：生抽醋糖水淀粉剁椒。', '锅中油稍多下茄子煎软。', '另起锅炒散肉末加豆瓣酱蒜末。', '放入茄子和酱汁翻炒收汁。'], tips: '茄子先盐腌挤干水分减少吸油量。' },
  { id: 46, name: '蚝油生菜', emoji: '🥬', category: '正餐热菜', tags: ['快手', '素菜', '粤菜'], imgClass: 'veg', desc: '鲜嫩爽脆30秒出锅的快手素菜', time: '5分钟', cal: '约60千卡', difficulty: '创造模式', ingredients: [], tools: ['炒锅'], steps: ['生菜洗净掰开。', '锅中水烧开加盐和油。', '生菜焯烫15秒捞出装盘。', '蒜末爆香加蚝油和水调成酱汁。', '酱汁浇在生菜上即可。'], tips: '焯水时间不要超过20秒否则生菜会软烂失去脆感。' },
  { id: 47, name: '京酱肉丝', emoji: '🥩', category: '正餐热菜', tags: ['家常', '京菜', '下饭'], imgClass: 'meat', desc: '酱香浓郁用豆腐皮卷着吃才正宗', time: '15分钟', cal: '约320千卡', difficulty: '创造模式', ingredients: ['猪肉'], tools: ['炒锅'], steps: ['猪里脊切丝加蛋清和淀粉上浆。', '热锅多油滑炒肉丝至变色盛出。', '锅中留底油炒香甜面酱。', '加少许水和糖熬浓酱汁。', '倒回肉丝翻炒裹匀酱汁出锅。'], tips: '甜面酱是灵魂不能用其他酱代替配豆腐皮吃才正宗。' },
  { id: 48, name: '蒜蓉粉丝蒸扇贝', emoji: '🦪', category: '正餐热菜', tags: ['硬菜', '海鲜', '蒸菜'], imgClass: 'mix', desc: '宴客必备蒜香扑鼻鲜美多汁', time: '15分钟', cal: '约180千卡', difficulty: '困难模式', ingredients: ['虾仁'], tools: ['蒸锅'], steps: ['扇贝洗净摆盘粉丝泡软铺在贝肉上。', '蒜末用油炒至微黄加生抽蚝油。', '蒜蓉酱铺在粉丝上。', '上蒸锅大火蒸5分钟。', '出锅撒葱花淋热油。'], tips: '蒸的时间不要超过6分钟否则贝肉会老。' },
  { id: 49, name: '孜然羊肉', emoji: '🍖', category: '正餐热菜', tags: ['硬菜', '西北菜', '烧烤味'], imgClass: 'meat', desc: '孜然飘香羊肉嫩滑不膻', time: '15分钟', cal: '约350千卡', difficulty: '困难模式', ingredients: ['羊肉', '青椒'], tools: ['炒锅'], steps: ['羊肉切片加料酒生抽淀粉腌制。', '洋葱青椒切块。', '热锅多油下羊肉滑炒至变色。', '加入洋葱青椒翻炒。', '大量孜然粉和辣椒粉调味。'], tips: '孜然粉出锅前再加炒太久孜然会发苦。' },
  { id: 50, name: '香菇油菜', emoji: '🥬', category: '正餐热菜', tags: ['家常', '素菜', '快手'], imgClass: 'veg', desc: '碧绿油菜配上肥厚香菇经典搭配', time: '10分钟', cal: '约120千卡', difficulty: '创造模式', ingredients: [], tools: ['炒锅'], steps: ['油菜洗净对半切开焯水备用。', '香菇切片。', '热锅下油炒香蒜末。', '下香菇翻炒至软。', '加入油菜加蚝油盐调味。'], tips: '油菜焯水时根朝下先烫根部再烫叶子整体更均匀。' },
  { id: 51, name: '椒盐虾', emoji: '🍤', category: '正餐热菜', tags: ['硬菜', '海鲜', '粤菜'], imgClass: 'mix', desc: '外壳酥脆虾肉弹牙连壳吃才过瘾', time: '15分钟', cal: '约280千卡', difficulty: '困难模式', ingredients: ['虾仁'], tools: ['炒锅'], steps: ['虾开背去虾线裹薄薄一层淀粉。', '油温七成炸至外壳酥脆。', '捞出沥油。', '锅中炒香蒜末辣椒椒盐。', '倒入炸好的虾快速翻匀。'], tips: '淀粉一定要薄裹多了影响口感。' },
  { id: 52, name: '干锅花菜', emoji: '🥦', category: '正餐热菜', tags: ['家常', '干锅', '下饭'], imgClass: 'veg', desc: '花菜焦香配五花肉片干煸出的美味', time: '15分钟', cal: '约250千卡', difficulty: '创造模式', ingredients: ['猪肉', '西兰花'], tools: ['炒锅'], steps: ['花菜掰小朵焯水1分钟沥干。', '五花肉切薄片。', '锅中少油煸炒五花肉至出油卷曲。', '加入花菜大火翻炒。', '加生抽蚝油干辣椒翻炒出锅。'], tips: '花菜焯水后一定要沥干否则炒不出干锅效果。' },
  { id: 53, name: '醋溜白菜', emoji: '🥬', category: '正餐热菜', tags: ['家常', '快手', '素菜'], imgClass: 'veg', desc: '酸甜脆爽北方冬季餐桌必备', time: '8分钟', cal: '约100千卡', difficulty: '创造模式', ingredients: ['白菜'], tools: ['炒锅'], steps: ['白菜帮片成薄片叶撕块分开。', '调汁：醋生抽糖水淀粉。', '热锅下油爆香干辣椒和蒜末。', '先炒白菜帮1分钟再加叶子。', '淋入酱汁大火翻炒出锅。'], tips: '帮和叶分开炒先炒帮后炒叶保证熟度一致。' },
  { id: 54, name: '咖喱鸡', emoji: '🍛', category: '正餐热菜', tags: ['家常', '异域', '下饭'], imgClass: 'mix', desc: '浓郁咖喱包裹嫩滑鸡肉拌饭一绝', time: '30分钟', cal: '约380千卡', difficulty: '创造模式', ingredients: ['鸡肉', '土豆', '胡萝卜'], tools: ['炒锅'], steps: ['鸡肉土豆胡萝卜切块。', '热锅下油炒香洋葱。', '加鸡肉炒至变色。', '加入土豆胡萝卜翻炒。', '加水没过食材放入咖喱块。', '小火煮15分钟至浓稠。'], tips: '关火后静置5分钟再吃咖喱会更入味。' },
  { id: 55, name: '木须肉', emoji: '🥒', category: '正餐热菜', tags: ['家常', '京菜', '快手'], imgClass: 'meat', desc: '鸡蛋木耳肉片黄瓜的黄金组合', time: '12分钟', cal: '约260千卡', difficulty: '创造模式', ingredients: ['猪肉', '鸡蛋', '黄瓜'], tools: ['炒锅'], steps: ['猪肉切片腌制鸡蛋炒熟盛出。', '木耳泡发撕小朵。', '热锅下肉片滑炒至变色。', '加入木耳和黄瓜片翻炒。', '倒回鸡蛋加生抽盐调味。'], tips: '鸡蛋先炒好最后放保持嫩滑不碎。' },

  // ===== 凉菜卤味 (16道) =====
  { id: 16, name: '凉拌黄瓜', emoji: '🥒', category: '凉菜卤味', tags: ['凉菜', '快手', '低卡'], imgClass: 'veg', desc: '清脆爽口夏日必备开胃凉菜', time: '5分钟', cal: '约60千卡', difficulty: '创造模式', ingredients: ['黄瓜'], tools: [], steps: ['黄瓜洗净拍碎切段。', '蒜末生抽香醋香油盐糖调汁。', '将酱汁倒入黄瓜中拌匀。', '腌制5分钟入味即可。'], tips: '用刀背拍黄瓜而不是切更容易入味。' },
  { id: 17, name: '凉拌鸡丝', emoji: '🍗', category: '凉菜卤味', tags: ['凉菜', '高蛋白', '低卡'], imgClass: 'meat', desc: '酸辣开胃低脂高蛋白减脂必备', time: '15分钟', cal: '约180千卡', difficulty: '创造模式', ingredients: ['鸡肉', '黄瓜'], tools: ['炒锅'], steps: ['鸡胸肉煮熟撕成细丝。', '黄瓜切丝。', '蒜末生抽醋辣椒油花椒油调汁。', '浇上酱汁撒芝麻和香菜。'], tips: '鸡胸肉筷子能扎透就关火余温焖熟更嫩。' },
  { id: 18, name: '卤牛肉', emoji: '🥩', category: '凉菜卤味', tags: ['凉菜', '硬菜'], imgClass: 'meat', desc: '酱香浓郁切片即食下酒神器', time: '90分钟', cal: '约350千卡', difficulty: '困难模式', ingredients: ['牛肉'], tools: ['炒锅'], steps: ['牛腱子冷水浸泡1小时去血水。', '焯水5分钟捞出。', '炒香姜葱八角桂皮香叶花椒。', '加生抽老抽冰糖料酒足量水。', '放入牛肉大火烧开转小火卤1小时。', '关火浸泡2小时以上。'], tips: '卤好后在汤汁里浸泡过夜味道最好。' },
  { id: 56, name: '凉拌木耳', emoji: '🍄', category: '凉菜卤味', tags: ['凉菜', '低卡', '清肠'], imgClass: 'veg', desc: '爽脆弹牙木耳清肠养生必备', time: '10分钟', cal: '约70千卡', difficulty: '创造模式', ingredients: [], tools: [], steps: ['干木耳泡发焯水2分钟过凉。', '蒜末生抽醋香油辣椒油调汁。', '木耳沥干倒入酱汁。', '拌匀撒白芝麻和香菜。'], tips: '木耳泡发不要超过2小时太久会产生毒素。' },
  { id: 57, name: '皮蛋豆腐', emoji: '🫘', category: '凉菜卤味', tags: ['凉菜', '快手', '低卡'], imgClass: 'veg', desc: '冰凉嫩滑夏日经典凉菜', time: '5分钟', cal: '约130千卡', difficulty: '创造模式', ingredients: ['豆腐'], tools: [], steps: ['嫩豆腐倒扣入盘。', '皮蛋切瓣围在豆腐周围。', '调汁：生抽醋香油蒜末姜末。', '浇在豆腐上撒葱花。'], tips: '豆腐先用开水烫一下去豆腥味口感更好。' },
  { id: 58, name: '口水鸡', emoji: '🐔', category: '凉菜卤味', tags: ['凉菜', '川菜', '麻辣'], imgClass: 'meat', desc: '麻辣鲜香嫩想到就流口水的经典凉菜', time: '30分钟', cal: '约320千卡', difficulty: '困难模式', ingredients: ['鸡肉'], tools: ['炒锅'], steps: ['鸡腿冷水下锅加姜片料酒煮熟。', '捞出放入冰水中浸泡。', '斩块装盘。', '调红油汁：辣椒油花椒油生抽醋糖蒜末。', '浇在鸡块上撒花生碎和葱花。'], tips: '煮好的鸡腿立刻冰水浸泡皮才会脆弹。' },
  { id: 59, name: '蒜泥白肉', emoji: '🥓', category: '凉菜卤味', tags: ['凉菜', '川菜', '硬菜'], imgClass: 'meat', desc: '肥而不腻蒜香扑鼻四川经典凉菜', time: '40分钟', cal: '约380千卡', difficulty: '困难模式', ingredients: ['猪肉'], tools: ['炒锅'], steps: ['二刀肉冷水下锅加姜片料酒煮至全熟。', '捞出放凉切薄片摆盘。', '大量蒜泥加生抽醋糖辣椒油调汁。', '酱汁浇在肉片上。'], tips: '肉要煮到筷子能轻松扎透切得越薄越好吃。' },
  { id: 60, name: '凉拌海带丝', emoji: '🌿', category: '凉菜卤味', tags: ['凉菜', '低卡', '高碘'], imgClass: 'veg', desc: '爽脆可口富含碘和膳食纤维', time: '10分钟', cal: '约60千卡', difficulty: '创造模式', ingredients: [], tools: [], steps: ['海带丝焯水2分钟过凉沥干。', '蒜末生抽醋香油辣椒油调汁。', '倒入海带丝中拌匀。', '撒白芝麻和少许糖提鲜。'], tips: '焯水时间不宜长否则不爽脆。' },
  { id: 61, name: '酱牛肉', emoji: '🥩', category: '凉菜卤味', tags: ['凉菜', '硬菜', '酱香'], imgClass: 'meat', desc: '酱香浓郁切薄片最香的冷盘硬菜', time: '120分钟', cal: '约330千卡', difficulty: '地狱模式', ingredients: ['牛肉'], tools: ['炒锅'], steps: ['牛腱子加黄豆酱甜面酱腌制过夜。', '冷水下锅焯水捞出。', '锅中炒香葱姜八角桂皮。', '加生抽老抽冰糖腌肉酱料和足量水。', '放入牛肉大火烧开转小火酱1.5小时。', '关火浸泡4小时以上。'], tips: '酱制和卤制的区别在于多了腌制步骤味道更浓郁。' },
  { id: 62, name: '泡椒凤爪', emoji: '🐔', category: '凉菜卤味', tags: ['凉菜', '川菜', '零食'], imgClass: 'meat', desc: '酸辣开胃追剧必备的胶原蛋白零食', time: '40分钟', cal: '约250千卡', difficulty: '困难模式', ingredients: ['鸡肉'], tools: ['炒锅'], steps: ['鸡爪剪去指甲焯水。', '锅中加水料酒姜片煮15分钟。', '捞出过冰水。', '泡椒连汁倒入碗中加白醋盐糖凉白开。', '放入鸡爪冰箱冷藏泡制过夜。'], tips: '煮鸡爪时间不要太久否则皮会烂过冰水让皮更Q弹。' },
  { id: 63, name: '糖拌西红柿', emoji: '🍅', category: '凉菜卤味', tags: ['凉菜', '快手', '童年'], imgClass: 'veg', desc: '最简单的凉菜最美好的童年回忆', time: '3分钟', cal: '约100千卡', difficulty: '创造模式', ingredients: ['番茄'], tools: [], steps: ['番茄洗净切片。', '均匀撒上白砂糖。', '静置5分钟等糖溶化出汁。'], tips: '冰镇后的糖拌西红柿更好吃汁水别倒掉最好喝了。' },
  { id: 64, name: '卤鸡腿', emoji: '🍗', category: '凉菜卤味', tags: ['凉菜', '快手'], imgClass: 'meat', desc: '比卤牛肉简单鸡腿肉质更嫩', time: '40分钟', cal: '约280千卡', difficulty: '创造模式', ingredients: ['鸡肉'], tools: ['炒锅'], steps: ['鸡腿划两刀焯水。', '锅中加八角桂皮香叶生抽老抽冰糖盐和水。', '放入鸡腿大火烧开转小火卤20分钟。', '关火浸泡30分钟入味。'], tips: '鸡腿卤好后浸泡时间越长越入味冷了更好吃。' },
  { id: 65, name: '凉拌三丝', emoji: '🥕', category: '凉菜卤味', tags: ['凉菜', '快手', '素菜'], imgClass: 'veg', desc: '海带丝粉丝豆腐皮的清爽组合', time: '10分钟', cal: '约120千卡', difficulty: '创造模式', ingredients: ['胡萝卜', '黄瓜'], tools: [], steps: ['海带丝粉丝分别焯水过凉。', '豆腐皮切丝胡萝卜黄瓜切丝。', '所有食材放入大碗。', '蒜末生抽醋香油辣椒油调汁。', '浇汁拌匀撒芝麻。'], tips: '三丝的搭配可以自由发挥关键是酱汁要调好。' },
  { id: 66, name: '盐水鸭', emoji: '🦆', category: '凉菜卤味', tags: ['凉菜', '硬菜', '南京'], imgClass: 'meat', desc: '南京名菜皮白肉红咸鲜适口', time: '120分钟', cal: '约350千卡', difficulty: '地狱模式', ingredients: ['鸡肉'], tools: ['炒锅'], steps: ['鸭子洗净沥干。', '花椒盐炒热抹遍鸭身腌制过夜。', '锅中加水葱姜八角料酒烧开。', '放入鸭子水再次烧开后转小火。', '保持水面微开煮40分钟。', '关火浸泡至凉。'], tips: '煮鸭子的时候水不能大开否则肉会柴。' },
  { id: 67, name: '五香花生米', emoji: '🥜', category: '凉菜卤味', tags: ['凉菜', '快手', '下酒'], imgClass: 'veg', desc: '咸香酥脆最经典的下酒小菜', time: '15分钟', cal: '约300千卡', difficulty: '创造模式', ingredients: [], tools: ['炒锅'], steps: ['花生米洗净沥干。', '锅中加水和八角桂皮香叶盐。', '放入花生米煮5分钟。', '捞出沥干。', '锅中不放油小火炒干水分至酥脆。'], tips: '也可以烤箱150度烤15分钟比炒的更均匀。' },

  // ===== 汤粥羹品 (16道) =====
  { id: 19, name: '番茄蛋花汤', emoji: '🍅', category: '汤粥羹品', tags: ['汤羹', '快手', '低卡'], imgClass: 'veg', desc: '酸甜开胃暖心暖胃的家常汤', time: '10分钟', cal: '约90千卡', difficulty: '创造模式', ingredients: ['番茄', '鸡蛋'], tools: ['炒锅'], steps: ['番茄切小块鸡蛋打散。', '锅中少油炒软番茄出汁。', '加适量水烧开煮3分钟。', '转小火沿筷子慢慢淋入蛋液。', '蛋花浮起后加盐香油葱花出锅。'], tips: '淋蛋液时用筷子引流蛋花更细更漂亮。' },
  { id: 20, name: '紫菜蛋花汤', emoji: '🍲', category: '汤粥羹品', tags: ['汤羹', '快手', '低卡'], imgClass: 'veg', desc: '简单快手鲜美无比3分钟上桌', time: '5分钟', cal: '约60千卡', difficulty: '创造模式', ingredients: ['鸡蛋'], tools: ['炒锅'], steps: ['紫菜撕碎放入碗中加虾皮。', '锅中水烧开转小火淋入蛋液。', '蛋花浮起后关火。', '将汤倒入放了紫菜的碗中。', '加盐香油葱花调味。'], tips: '紫菜不要煮用热汤冲开最能保持鲜味。' },
  { id: 68, name: '酸辣汤', emoji: '🥘', category: '汤粥羹品', tags: ['汤羹', '开胃', '低卡'], imgClass: 'mix', desc: '酸辣开胃豆腐丝蛋花木耳的完美融合', time: '15分钟', cal: '约120千卡', difficulty: '创造模式', ingredients: ['豆腐', '鸡蛋'], tools: ['炒锅'], steps: ['豆腐切丝木耳香菇切丝。', '锅中加水烧开放入豆腐丝和菌菇丝。', '加生抽醋白胡椒粉调味。', '淋入蛋液形成蛋花。', '水淀粉勾芡至适当浓稠。'], tips: '醋要最后加否则酸味会挥发白胡椒粉是灵魂。' },
  { id: 69, name: '冬瓜排骨汤', emoji: '🍖', category: '汤粥羹品', tags: ['汤羹', '清淡', '降火'], imgClass: 'meat', desc: '清甜不腻冬瓜软烂排骨酥香', time: '60分钟', cal: '约300千卡', difficulty: '困难模式', ingredients: ['猪肉'], tools: ['炒锅'], steps: ['排骨焯水去血沫。', '冬瓜去皮切大块。', '排骨加足量水大火烧开转小火炖40分钟。', '加入冬瓜再炖15分钟。', '加盐调味撒葱花。'], tips: '冬瓜不要一开始就放否则会炖化掉。' },
  { id: 70, name: '鲫鱼豆腐汤', emoji: '🐟', category: '汤粥羹品', tags: ['汤羹', '奶白汤', '高蛋白'], imgClass: 'mix', desc: '汤色奶白鲜掉眉毛的经典汤品', time: '30分钟', cal: '约220千卡', difficulty: '困难模式', ingredients: ['鱼肉', '豆腐'], tools: ['炒锅'], steps: ['鲫鱼处理干净两面划刀。', '热锅下油煎鱼至两面金黄。', '加开水和姜片大火煮10分钟。', '汤色变白后放入豆腐块。', '再煮5分钟加盐和白胡椒粉。'], tips: '想要汤白一定要加热水大火煮煎鱼要煎透。' },
  { id: 71, name: '银耳莲子羹', emoji: '🍧', category: '汤粥羹品', tags: ['汤羹', '甜品', '养生'], imgClass: 'veg', desc: '胶质满满滋阴润肺的甜品羹', time: '60分钟', cal: '约150千卡', difficulty: '困难模式', ingredients: [], tools: ['电饭煲'], steps: ['银耳提前泡发撕小朵。', '莲子去芯泡发。', '银耳加足量水大火煮开。', '转小火炖40分钟至出胶。', '加冰糖和莲子再炖15分钟。', '出锅前放几颗枸杞。'], tips: '银耳泡发后撕得越小越容易出胶用压力锅15分钟即可。' },
  { id: 72, name: '玉米排骨汤', emoji: '🌽', category: '汤粥羹品', tags: ['汤羹', '清甜', '家常'], imgClass: 'mix', desc: '玉米的甜和排骨的鲜完美融合', time: '50分钟', cal: '约350千卡', difficulty: '创造模式', ingredients: ['猪肉', '玉米', '胡萝卜'], tools: ['炒锅'], steps: ['排骨焯水玉米切段胡萝卜切块。', '排骨加足量水大火烧开。', '加入玉米和胡萝卜。', '转小火炖30分钟。', '加盐调味即可。'], tips: '用甜玉米汤更甜糯玉米更有嚼劲看个人喜好。' },
  { id: 73, name: '酸菜鱼', emoji: '🐟', category: '汤粥羹品', tags: ['汤羹', '川菜', '硬菜'], imgClass: 'meat', desc: '酸爽麻辣鱼片嫩滑的川菜硬菜', time: '30分钟', cal: '约380千卡', difficulty: '地狱模式', ingredients: ['鱼肉'], tools: ['炒锅'], steps: ['草鱼片成薄片加蛋清淀粉腌制。', '酸菜切段炒香。', '加水烧开放入鱼骨煮5分钟。', '捞出鱼骨和酸菜垫碗底。', '汤中滑入鱼片变色即捞出。', '上面放干辣椒花椒淋热油。'], tips: '鱼片要片得薄下锅后不要搅动等它自然变色。' },
  { id: 74, name: '南瓜浓汤', emoji: '🎃', category: '汤粥羹品', tags: ['汤羹', '西式', '低卡'], imgClass: 'veg', desc: '细腻顺滑南瓜本身的甜味就足够', time: '20分钟', cal: '约140千卡', difficulty: '创造模式', ingredients: [], tools: ['炒锅'], steps: ['南瓜去皮切块蒸熟。', '蒸好的南瓜放入搅拌机。', '加适量牛奶打成泥。', '倒回锅中加热加盐和黑胡椒。', '盛碗后淋少许淡奶油装饰。'], tips: '用豆浆代替牛奶就是纯素版一样好喝。' },
  { id: 75, name: '山药排骨汤', emoji: '🦴', category: '汤粥羹品', tags: ['汤羹', '养生', '健脾'], imgClass: 'mix', desc: '山药绵软排骨酥烂健脾养胃好汤', time: '60分钟', cal: '约320千卡', difficulty: '创造模式', ingredients: ['猪肉'], tools: ['炒锅'], steps: ['排骨焯水捞出。', '山药去皮切段（戴手套防痒）。', '排骨加足量水炖40分钟。', '加入山药段再炖15分钟。', '加盐调味撒枸杞。'], tips: '山药去皮一定要戴手套山药的黏液会让皮肤奇痒。' },
  { id: 76, name: '绿豆汤', emoji: '🫘', category: '汤粥羹品', tags: ['汤羹', '消暑', '甜品'], imgClass: 'veg', desc: '清热解暑夏天必备的消暑神器', time: '40分钟', cal: '约120千卡', difficulty: '创造模式', ingredients: [], tools: ['电饭煲'], steps: ['绿豆洗净泡2小时。', '绿豆加足量水大火煮开。', '转小火煮30分钟至绿豆开花。', '加冰糖调味。', '冷藏后饮用更佳。'], tips: '绿豆汤煮出来绿色的关键是不要盖锅盖盖上会变红。' },
  { id: 77, name: '胡辣汤', emoji: '🍲', category: '汤粥羹品', tags: ['汤羹', '河南', '早餐'], imgClass: 'mix', desc: '胡椒味浓配油条河南人的早餐灵魂', time: '25分钟', cal: '约200千卡', difficulty: '困难模式', ingredients: ['豆腐'], tools: ['炒锅'], steps: ['牛肉高汤加水烧开。', '加入豆腐丝海带丝面筋。', '加大量白胡椒粉和花椒粉。', '水淀粉勾芡至浓稠。', '盛碗淋醋和香油。'], tips: '白胡椒粉是灵魂一定要放够醋是点睛之笔。' },
  { id: 78, name: '红豆沙', emoji: '🫘', category: '汤粥羹品', tags: ['汤羹', '甜品', '传统'], imgClass: 'veg', desc: '绵密香甜自制红豆沙秒杀市售', time: '60分钟', cal: '约250千卡', difficulty: '困难模式', ingredients: [], tools: ['电饭煲'], steps: ['红豆泡发4小时以上。', '红豆加水煮至软烂。', '用勺子碾压成泥。', '锅中加少许油和糖。', '小火不停翻炒至水分收干。'], tips: '炒豆沙一定要小火不停翻糊了就前功尽弃了。' },
  { id: 79, name: '醪糟鸡蛋汤', emoji: '🥚', category: '汤粥羹品', tags: ['汤羹', '甜品', '早餐'], imgClass: 'veg', desc: '酒酿香甜配嫩滑蛋花暖心早餐汤', time: '8分钟', cal: '约180千卡', difficulty: '创造模式', ingredients: ['鸡蛋'], tools: ['炒锅'], steps: ['锅中加水烧开。', '加入醪糟（酒酿）和冰糖。', '转小火淋入蛋液。', '蛋花浮起后加枸杞。', '盛碗滴几滴香油。'], tips: '醪糟不能久煮否则酒味会挥发蛋花成型就关火。' },
  { id: 80, name: '味噌汤', emoji: '🍜', category: '汤粥羹品', tags: ['汤羹', '日式', '低卡'], imgClass: 'veg', desc: '日料店标配简单温暖的一碗', time: '8分钟', cal: '约80千卡', difficulty: '创造模式', ingredients: ['豆腐'], tools: ['炒锅'], steps: ['昆布和柴鱼花煮高汤或直接用水。', '豆腐切小丁海带芽泡发。', '高汤中放入豆腐和海带芽。', '关火后用漏勺化入味噌。', '撒葱花即可。'], tips: '味噌一定要关火后再加煮沸会破坏味噌的香气和营养。' },

  // ===== 特色小吃 (18道) =====
  { id: 22, name: '煎饺', emoji: '🥟', category: '特色小吃', tags: ['小吃', '主食'], imgClass: 'mix', desc: '底部金黄酥脆内馅鲜美多汁', time: '20分钟', cal: '约320千卡', difficulty: '困难模式', ingredients: ['猪肉', '白菜'], tools: ['炒锅'], steps: ['猪肉剁碎白菜剁碎挤干混合加调料。', '包入饺子皮捏紧封口。', '平底锅刷油整齐摆放饺子。', '中火煎至底部金黄。', '加半碗水盖上锅盖焖煮。', '水收干揭开锅盖煎至焦脆出锅。'], tips: '加水时到饺子1/3高度即可水太多皮会烂。' },
  { id: 23, name: '春卷', emoji: '🌯', category: '特色小吃', tags: ['小吃', '油炸'], imgClass: 'mix', desc: '外酥里嫩金黄酥脆的传统小吃', time: '30分钟', cal: '约380千卡', difficulty: '困难模式', ingredients: ['猪肉', '白菜', '胡萝卜'], tools: ['炒锅'], steps: ['猪肉切丝白菜胡萝卜切丝。', '热锅炒香肉丝加入蔬菜丝翻炒调味放凉。', '取春卷皮放入适量馅料。', '卷起两边折入封口处抹面糊粘牢。', '油温六成热下春卷炸至金黄。'], tips: '馅料一定要放凉再包否则春卷皮会被热气浸软。' },
  { id: 81, name: '葱油饼', emoji: '🫓', category: '特色小吃', tags: ['小吃', '面食', '上海'], imgClass: 'mix', desc: '层层酥脆葱香扑鼻上海经典小吃', time: '30分钟', cal: '约350千卡', difficulty: '困难模式', ingredients: [], tools: ['炒锅'], steps: ['面粉加温水和成面团醒发30分钟。', '擀成薄片抹上葱油撒葱花。', '卷起来盘成螺旋状。', '再擀成饼。', '平底锅多油中火煎至两面金黄。'], tips: '面要醒够时间才容易擀开油多一点饼才会酥。' },
  { id: 82, name: '小笼包', emoji: '🥟', category: '特色小吃', tags: ['小吃', '上海', '硬菜'], imgClass: 'meat', desc: '皮薄汤多肉鲜上海名片级小吃', time: '90分钟', cal: '约280千卡', difficulty: '地狱模式', ingredients: ['猪肉'], tools: ['蒸锅'], steps: ['猪皮冻切丁混入肉馅。', '面粉加水和成面团醒发。', '擀成薄皮。', '包入馅料捏出18个褶。', '上蒸锅大火蒸6分钟。'], tips: '皮要擀得中间厚边上薄包的时候馅料不能太多。' },
  { id: 83, name: '锅贴', emoji: '🥟', category: '特色小吃', tags: ['小吃', '面食', '北方'], imgClass: 'meat', desc: '冰花脆底北方街头经典早餐', time: '20分钟', cal: '约330千卡', difficulty: '创造模式', ingredients: ['猪肉', '白菜'], tools: ['炒锅'], steps: ['和煎饺一样的馅料。', '包成开口的长条形。', '平底锅刷油摆入锅贴。', '中火煎至底部微黄。', '加面粉水到1/3高度。', '盖盖焖至水干形成冰花脆底。'], tips: '加面粉水而不是清水才能出漂亮的冰花脆底。' },
  { id: 84, name: '肉夹馍', emoji: '🥙', category: '特色小吃', tags: ['小吃', '西安', '硬菜'], imgClass: 'meat', desc: '馍酥肉香西安人的汉堡包', time: '120分钟', cal: '约450千卡', difficulty: '地狱模式', ingredients: ['猪肉', '青椒'], tools: ['炒锅'], steps: ['五花肉加八角桂皮香叶生抽老抽冰糖炖1.5小时。', '面粉加酵母和面发酵。', '分成剂子擀成饼。', '平底锅烙至两面金黄蓬起。', '肉剁碎加青椒碎夹入馍中。', '浇一勺卤汁。'], tips: '肉一定要炖到筷子一夹就烂浇汁是灵魂。' },
  { id: 85, name: '驴打滚', emoji: '🍡', category: '特色小吃', tags: ['小吃', '甜品', '北京'], imgClass: 'veg', desc: '糯米卷红豆沙裹黄豆粉软糯香甜', time: '30分钟', cal: '约280千卡', difficulty: '创造模式', ingredients: [], tools: [], steps: ['糯米粉加水和成面团蒸熟。', '擀成薄片。', '均匀抹上红豆沙。', '卷起来。', '外面滚上炒熟的黄豆粉。', '切段即可。'], tips: '糯米团很黏擀的时候用保鲜膜隔着防粘。' },
  { id: 86, name: '南瓜饼', emoji: '🎃', category: '特色小吃', tags: ['小吃', '甜品', '点心'], imgClass: 'veg', desc: '外酥里糯南瓜香菜楼必点小点心', time: '25分钟', cal: '约220千卡', difficulty: '创造模式', ingredients: [], tools: ['炒锅'], steps: ['南瓜蒸熟压成泥。', '加入糯米粉和糖揉成团。', '分成小剂子搓圆压扁。', '裹上面包糠。', '油温五成热炸至金黄。'], tips: '南瓜含水量不同糯米粉分次加揉到不粘手为原则。' },
  { id: 87, name: '烧卖', emoji: '🥟', category: '特色小吃', tags: ['小吃', '广式', '点心'], imgClass: 'mix', desc: '花朵般的造型糯米猪肉馅咸香软糯', time: '40分钟', cal: '约300千卡', difficulty: '困难模式', ingredients: ['猪肉', '米饭'], tools: ['蒸锅'], steps: ['糯米提前泡发蒸熟。', '猪肉丁香菇丁炒香。', '和糯米饭拌匀调味。', '烧卖皮中间放馅。', '用虎口收拢成花形。', '上蒸锅大火蒸8分钟。'], tips: '收口的时候不要太紧上面露出的馅料才好看。' },
  { id: 88, name: '糖不甩', emoji: '🍡', category: '特色小吃', tags: ['小吃', '甜品', '广东'], imgClass: 'veg', desc: 'Q弹糯米丸子裹上花生芝麻糖粉', time: '15分钟', cal: '约260千卡', difficulty: '创造模式', ingredients: [], tools: [], steps: ['糯米粉加温水和成团。', '搓成小圆子。', '水开后下锅煮至浮起。', '捞出过凉水。', '花生碎芝麻和糖混合。', '圆子滚上糖粉即可。'], tips: '煮好的圆子过凉水会更Q弹糖粉要趁圆子表面湿润时滚。' },
  { id: 89, name: '蛋挞', emoji: '🥧', category: '特色小吃', tags: ['小吃', '甜品', '烘焙'], imgClass: 'mix', desc: '酥脆挞皮配上嫩滑蛋液茶餐厅头牌', time: '35分钟', cal: '约280千卡', difficulty: '困难模式', ingredients: ['鸡蛋'], tools: ['烤箱'], steps: ['挞皮：面粉加黄油揉成团冷藏。', '蛋液：鸡蛋加牛奶糖炼乳搅匀过筛。', '挞皮擀薄铺入模具。', '倒入蛋液八分满。', '烤箱200度烤20分钟至表面焦斑。'], tips: '蛋液一定要过筛才嫩滑烤到表面出现焦斑才是正宗葡式蛋挞。' },
  { id: 90, name: '凉皮', emoji: '🍝', category: '特色小吃', tags: ['小吃', '陕西', '凉菜'], imgClass: 'veg', desc: '爽滑筋道配上面筋黄瓜丝夏日最爱', time: '40分钟', cal: '约250千卡', difficulty: '地狱模式', ingredients: ['黄瓜'], tools: [], steps: ['面粉加水和成硬面团。', '在水中反复揉洗面团直到剩下面筋。', '洗面的水沉淀4小时倒掉上层清水。', '沉淀的淀粉浆搅匀。', '舀一勺倒入平盘蒸2分钟。', '取出过凉水揭下切条。'], tips: '洗面是关键步骤要洗到面团变成海绵状的面筋才行。' },
  { id: 91, name: '糯米鸡', emoji: '🍗', category: '特色小吃', tags: ['小吃', '广式', '管饱'], imgClass: 'mix', desc: '荷叶包裹的糯米鸡肉香菇香气四溢', time: '60分钟', cal: '约380千卡', difficulty: '困难模式', ingredients: ['鸡肉', '米饭'], tools: ['蒸锅'], steps: ['糯米泡4小时蒸至半熟。', '鸡肉香菇腊肠切丁炒香调味。', '荷叶泡软铺开。', '一层糯米一层馅料再一层糯米。', '用荷叶包好。', '上蒸锅大火蒸30分钟。'], tips: '荷叶要提前泡软包的时候要包紧不要有缝隙。' },
  { id: 92, name: '麻球', emoji: '⚽', category: '特色小吃', tags: ['小吃', '甜品', '油炸'], imgClass: 'veg', desc: '外酥中空裹着豆沙早餐摊人气王', time: '30分钟', cal: '约260千卡', difficulty: '困难模式', ingredients: [], tools: ['炒锅'], steps: ['糯米粉加糖水和成团。', '包入红豆沙馅搓圆。', '表面滚上白芝麻。', '油温五成热下锅。', '用勺子不停按压使其膨胀。', '炸至金黄捞出。'], tips: '炸的时候一定要用勺子不停压这是麻球中空膨胀的关键。' },
  { id: 93, name: '鸡蛋仔', emoji: '🧇', category: '特色小吃', tags: ['小吃', '甜品', '香港'], imgClass: 'mix', desc: '外脆里软蛋香浓郁香港街头经典', time: '15分钟', cal: '约300千卡', difficulty: '困难模式', ingredients: ['鸡蛋'], tools: ['烤箱'], steps: ['鸡蛋加糖打发。', '加面粉牛奶融化的黄油搅匀。', '面糊静置15分钟。', '鸡蛋仔模具刷油预热。', '倒入面糊翻面烤3-4分钟。'], tips: '没有鸡蛋仔机可以用章鱼烧模具代替。' },
  { id: 94, name: '烤冷面', emoji: '🍜', category: '特色小吃', tags: ['小吃', '东北', '街头'], imgClass: 'mix', desc: '酸甜酱汁配鸡蛋香肠东北街头霸主', time: '10分钟', cal: '约350千卡', difficulty: '创造模式', ingredients: ['鸡蛋', '面条'], tools: ['炒锅'], steps: ['平底锅刷油放冷面片。', '打一个鸡蛋在面上摊开。', '翻面刷蒜蓉辣酱和番茄酱。', '放香肠和洋葱碎。', '卷起来切段。'], tips: '蒜蓉辣酱和番茄酱的混合酱汁是关键。' },
  { id: 95, name: '肠粉', emoji: '🥢', category: '特色小吃', tags: ['小吃', '广式', '早餐'], imgClass: 'mix', desc: '薄如蝉翼滑嫩爽口广东人的早餐灵魂', time: '20分钟', cal: '约200千卡', difficulty: '困难模式', ingredients: ['鸡蛋', '猪肉'], tools: ['蒸锅'], steps: ['粘米粉加澄面和水调成米浆。', '平盘刷油舀一勺米浆。', '放上肉末和鸡蛋液。', '上蒸锅大火蒸2分钟。', '用刮板卷起装盘。', '淋生抽和香油。'], tips: '米浆要搅匀没有颗粒蒸的时间不要超过2分钟。' },
  { id: 96, name: '糖葫芦', emoji: '🍢', category: '特色小吃', tags: ['小吃', '甜品', '北方'], imgClass: 'veg', desc: '冰糖脆壳包裹酸甜山楂童年的味道', time: '25分钟', cal: '约180千卡', difficulty: '困难模式', ingredients: [], tools: [], steps: ['山楂洗净去核穿串。', '冰糖加水熬至拉丝约150度。', '山楂串在糖浆中快速滚一圈。', '放在油纸上冷却。', '糖壳变硬即可。'], tips: '熬糖的温度是关键用筷子蘸糖浆放入冷水中变脆就对了。' },
  { id: 97, name: '炒河粉', emoji: '🍜', category: '特色小吃', tags: ['小吃', '广式', '主食'], imgClass: 'mix', desc: '干香够镬气广式大排档的灵魂主食', time: '10分钟', cal: '约400千卡', difficulty: '困难模式', ingredients: ['牛肉', '面条'], tools: ['炒锅'], steps: ['河粉抖散。', '牛肉切片腌制。', '热锅多油下牛肉滑炒至变色。', '加入河粉大火翻炒。', '加生抽老抽豆芽韭菜。', '大火快炒30秒出锅。'], tips: '河粉要提前抖散炒的时候火一定要大才够镬气。' },
  { id: 98, name: '汤圆', emoji: '⚪', category: '特色小吃', tags: ['小吃', '甜品', '节日'], imgClass: 'veg', desc: '软糯香甜黑芝麻馅流心是最高境界', time: '30分钟', cal: '约250千卡', difficulty: '创造模式', ingredients: [], tools: [], steps: ['黑芝麻粉加糖和猪油拌成馅。', '冷冻成小块方便包。', '糯米粉加温水和成团。', '包入芝麻馅搓圆。', '水开下锅煮至浮起。'], tips: '馅料冷冻后更容易包煮汤圆水要多火要大。' },
  { id: 99, name: '粽子', emoji: '🎋', category: '特色小吃', tags: ['小吃', '节日', '硬菜'], imgClass: 'mix', desc: '箬叶飘香糯米软糯端午节的仪式感', time: '150分钟', cal: '约350千卡', difficulty: '地狱模式', ingredients: ['猪肉', '米饭'], tools: ['电饭煲'], steps: ['糯米和粽叶提前泡一晚。', '五花肉加生抽老抽腌制。', '粽叶折成漏斗状。', '放一层米一块肉再一层米。', '包好用绳子捆紧。', '加水没过粽子煮2小时。'], tips: '捆粽子一定要紧否则煮的时候会散绳子用棉线不要用塑料绳。' },
  { id: 100, name: '钵仔糕', emoji: '🧁', category: '特色小吃', tags: ['小吃', '甜品', '广东'], imgClass: 'veg', desc: 'Q弹爽口五颜六色广东人童年的钵仔糕', time: '25分钟', cal: '约150千卡', difficulty: '创造模式', ingredients: [], tools: ['蒸锅'], steps: ['粘米粉加澄面和水搅匀。', '加糖搅至融化。', '小碗中放入红豆或水果粒。', '倒入米浆八分满。', '上蒸锅大火蒸15分钟。', '放凉后用竹签挑出。'], tips: '一定要放凉了才Q弹热的软趴趴不好吃。' },
];

// ============ 菜谱生成逻辑 ============
function generateRecipe() {
  const vegetables = getSelectedValues('vegetableGroup');
  const meats = getSelectedValues('meatGroup');
  const staples = getSelectedValues('stapleGroup');
  const tools = getSelectedValues('toolGroup');
  const difficulty = getSelectedDifficulty();

  if (vegetables.length === 0 && meats.length === 0) {
    showToast('😅 至少选一种菜菜或肉肉哦～');
    return;
  }

  if (!difficulty) {
    showToast('⚡ 请选择一个难度模式～');
    return;
  }

  const btn = document.getElementById('btnGenerate');
  btn.textContent = '🔄 正在生成…';
  btn.disabled = true;

  setTimeout(() => {
    const recipe = findMatchingRecipe(vegetables, meats, tools, difficulty);
    displayResult(recipe, vegetables, meats, staples, tools, difficulty);
    btn.innerHTML = '<span class="sparkle">🪄</span> 一键生成菜谱';
    btn.disabled = false;

    if (window.innerWidth <= 768) {
      document.getElementById('resultArea').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // 保存到生成历史
    saveRecipeToHistory(recipe, vegetables, meats, staples, tools, difficulty);
    updateCookedCount();
    checkAchievements();
  }, 800);
}

function findMatchingRecipe(vegetables, meats, tools, difficulty) {
  const allIngredients = [...vegetables, ...meats];
  const allTools = tools.length > 0 ? tools : ['炒锅'];

  let candidates = RECIPE_DB.filter(r => r.difficulty === difficulty);
  if (candidates.length === 0) candidates = RECIPE_DB;

  let bestMatch = null;
  let bestScore = -1;

  candidates.forEach(recipe => {
    let score = 0;
    allIngredients.forEach(ing => {
      if (recipe.ingredients.includes(ing)) score += 3;
    });
    allTools.forEach(tool => {
      if (recipe.tools.includes(tool)) score += 1;
    });
    if (score > bestScore) {
      bestScore = score;
      bestMatch = recipe;
    }
  });

  if (!bestMatch || bestScore === 0) {
    bestMatch = candidates[Math.floor(Math.random() * candidates.length)];
  }

  return bestMatch;
}

function displayResult(recipe, vegetables, meats, staples, tools, difficulty) {
  const area = document.getElementById('resultArea');
  if (!area) return;

  const diffEmoji = difficulty === '创造模式' ? '✨' : difficulty === '困难模式' ? '🔥' : '💀';

  const html = `
    <div class="result-card">
      <div class="result-header">
        <span class="recipe-icon">${recipe.emoji}</span>
        <div>
          <h3>${recipe.name}</h3>
          <div class="recipe-meta">
            <span class="meta-item">⏱ ${recipe.time}</span>
            <span class="meta-item">🔥 ${recipe.cal}</span>
            <span class="meta-item">${diffEmoji} ${difficulty}</span>
            ${tools.length > 0 ? `<span class="meta-item">🍳 ${tools.join('、')}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="recipe-section">
        <h4>📝 食材清单</h4>
        <p>
          ${vegetables.length > 0 ? `🥬 蔬菜：${vegetables.join('、')}<br>` : ''}
          ${meats.length > 0 ? `🥩 肉类：${meats.join('、')}<br>` : ''}
          ${staples.length > 0 ? `🍚 主食：${staples.join('、')}<br>` : ''}
        </p>
      </div>
      <div class="recipe-section">
        <h4>👨‍🍳 烹饪步骤</h4>
        <ol>${recipe.steps.map(s => `<li>${s}</li>`).join('')}</ol>
      </div>
      <div class="recipe-section">
        <h4>💡 小贴士</h4>
        <p>${recipe.tips}</p>
      </div>
      <div style="text-align:center; margin-top:16px;">
        <button class="btn-regen" onclick="generateRecipe()">🔄 不满意？换一个</button>
      </div>
    </div>
  `;

  area.innerHTML = html;
}

// ============ 生成历史 ============
function saveRecipeToHistory(recipe, vegetables, meats, staples, tools, difficulty) {
  const history = JSON.parse(localStorage.getItem('recipeHistory') || '[]');
  history.unshift({
    recipeId: recipe.id,
    recipeName: recipe.name,
    recipeEmoji: recipe.emoji,
    recipeCal: recipe.cal,
    recipeTime: recipe.time,
    difficulty: difficulty,
    vegetables: vegetables,
    meats: meats,
    staples: staples,
    tools: tools,
    timestamp: new Date().toISOString()
  });
  // 最多保存 50 条
  if (history.length > 50) history.length = 50;
  localStorage.setItem('recipeHistory', JSON.stringify(history));
}

function showHistoryModal() {
  const history = JSON.parse(localStorage.getItem('recipeHistory') || '[]');

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  let listHTML = '';
  if (history.length === 0) {
    listHTML = `
      <div class="empty-state" style="padding:30px 0;">
        <span class="empty-emoji">📋</span>
        <p class="empty-text">暂无生成历史</p>
        <p class="empty-sub">去首页生成你的第一道菜谱吧～</p>
      </div>`;
  } else {
    listHTML = `<div class="history-list">` + history.map((h, i) => `
      <div class="history-item" onclick="viewRecipeDetail(${h.recipeId}); this.closest('.modal-overlay').remove();">
        <span class="history-emoji">${h.recipeEmoji}</span>
        <div class="history-info">
          <div class="history-name">${h.recipeName}</div>
          <div class="history-meta">
            ${h.difficulty} · ${h.recipeTime} · ${h.recipeCal}
            ${h.vegetables.length > 0 ? ' · 🥬' + h.vegetables.join('、') : ''}
            ${h.meats.length > 0 ? ' · 🥩' + h.meats.join('、') : ''}
          </div>
        </div>
        <span class="history-time">${formatTimeAgo(h.timestamp)}</span>
      </div>
    `).join('') + `</div>`;
  }

  overlay.innerHTML = `
    <div class="modal-dialog" style="position:relative; max-width:640px;">
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">✕</button>
      <div class="modal-title">📋 生成历史</div>
      ${listHTML}
      ${history.length > 0 ? `<div style="text-align:center;margin-top:12px;">
        <button class="btn-regen" onclick="clearHistory(); this.closest('.modal-overlay').remove();">🗑 清空历史</button>
      </div>` : ''}
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  const onEsc = (e) => { if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onEsc); } };
  document.addEventListener('keydown', onEsc);
}

function clearHistory() {
  localStorage.removeItem('recipeHistory');
  showToast('🗑 历史记录已清空');
}

function formatTimeAgo(isoStr) {
  const now = new Date();
  const then = new Date(isoStr);
  const diffMin = Math.floor((now - then) / 60000);
  if (diffMin < 1) return '刚刚';
  if (diffMin < 60) return diffMin + '分钟前';
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return diffHr + '小时前';
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return diffDay + '天前';
  return Math.floor(diffDay / 30) + '个月前';
}

// ============ 菜谱列表页 ============
let currentFilter = 'all';

function loadRecipeList() {
  const list = document.getElementById('recipeList');
  if (!list) return;
  renderRecipes(RECIPE_DB, list);
}

function renderRecipes(recipes, container) {
  const emptyState = document.getElementById('emptyState');
  if (recipes.length === 0) {
    container.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
    return;
  }
  if (emptyState) emptyState.style.display = 'none';

  const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');

  container.innerHTML = recipes.map(r => {
    const isFav = favorites.includes(r.id);
    return `
    <div class="recipe-card" data-id="${r.id}" data-category="${r.category}" data-name="${r.name}">
      <div class="card-img ${r.imgClass}" onclick="trackRecipeClick(${r.id}); viewRecipeDetail(${r.id});">
        <span style="font-size:3.5rem;">${r.emoji}</span>
        <span class="cal-tag">${r.cal}</span>
        <button class="fav-btn ${isFav ? 'favorited' : ''}" onclick="event.stopPropagation(); toggleFavorite(${r.id}, this);" title="${isFav ? '取消收藏' : '收藏'}">
          ${isFav ? '❤️' : '🤍'}
        </button>
      </div>
      <div class="card-body" onclick="trackRecipeClick(${r.id}); viewRecipeDetail(${r.id});">
        <h3>${r.name}</h3>
        <p class="card-desc">${r.desc}</p>
        <div class="card-tags">
          <span class="diff-${r.difficulty === '创造模式' ? 'easy' : r.difficulty === '困难模式' ? 'hard' : 'hell'}">${r.difficulty}</span>
          ${r.tags.map(t => `<span>${t}</span>`).join('')}
          <span>⏱ ${r.time}</span>
        </div>
      </div>
    </div>
  `}).join('');
}

function setFilter(filter, el) {
  currentFilter = filter;
  document.querySelectorAll('#filterBar .filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');

  const list = document.getElementById('recipeList');
  if (filter === 'all') {
    renderRecipes(RECIPE_DB, list);
  } else {
    renderRecipes(RECIPE_DB.filter(r => r.category === filter || r.tags.includes(filter)), list);
  }
}

function viewRecipeDetail(id) {
  const recipe = RECIPE_DB.find(r => r.id === id);
  if (!recipe) return;

  const diffEmoji = recipe.difficulty === '创造模式' ? '✨' : recipe.difficulty === '困难模式' ? '🔥' : '💀';
  const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
  const isFav = favorites.includes(recipe.id);

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal-dialog" style="position:relative;">
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">✕</button>
      <div class="modal-title">${recipe.emoji} ${recipe.name}</div>
      <div class="recipe-meta" style="margin-bottom:14px;">
        <span class="meta-item">⏱ ${recipe.time}</span>
        <span class="meta-item">🔥 ${recipe.cal}</span>
        <span class="meta-item">${diffEmoji} ${recipe.difficulty}</span>
        <span class="meta-item" style="cursor:pointer;" onclick="toggleFavorite(${recipe.id}); this.textContent='${isFav ? '❤️ 已收藏' : '🤍 收藏'}';">
          ${isFav ? '❤️ 已收藏' : '🤍 收藏'}
        </span>
      </div>
      <div class="recipe-section">
        <h4>📝 食材</h4>
        <p>${recipe.ingredients.join('、')} | 厨具：${recipe.tools.length > 0 ? recipe.tools.join('、') : '无需特殊厨具'}</p>
      </div>
      <div class="recipe-section">
        <h4>👨‍🍳 步骤</h4>
        <ol>${recipe.steps.map(s => `<li>${s}</li>`).join('')}</ol>
      </div>
      <div class="recipe-section">
        <h4>💡 小贴士</h4>
        <p>${recipe.tips}</p>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  const onEsc = (e) => { if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onEsc); } };
  document.addEventListener('keydown', onEsc);
}

// ============ 收藏功能 ============
function toggleFavorite(recipeId, btnEl) {
  let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
  const idx = favorites.indexOf(recipeId);

  if (idx > -1) {
    favorites.splice(idx, 1);
    if (btnEl) { btnEl.classList.remove('favorited'); btnEl.textContent = '🤍'; }
    showToast('已取消收藏');
  } else {
    favorites.push(recipeId);
    if (btnEl) { btnEl.classList.add('favorited'); btnEl.textContent = '❤️'; }
    showToast('❤️ 已加入收藏');
  }

  localStorage.setItem('favorites', JSON.stringify(favorites));
  localStorage.setItem('favCount', favorites.length.toString());
  loadProfileStats();
  checkAchievements();

  // 刷新当前页卡片
  const list = document.getElementById('recipeList');
  if (list) {
    const currentRecipes = currentFilter === 'all' ? RECIPE_DB : RECIPE_DB.filter(r => r.category === currentFilter || r.tags.includes(currentFilter));
    renderRecipes(currentRecipes, list);
  }
}

function showFavoritesModal() {
  const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  let listHTML = '';
  if (favorites.length === 0) {
    listHTML = `
      <div class="empty-state" style="padding:30px 0;">
        <span class="empty-emoji">❤️</span>
        <p class="empty-text">暂无收藏菜谱</p>
        <p class="empty-sub">去菜谱页面点击爱心收藏吧～</p>
      </div>`;
  } else {
    const favRecipes = favorites.map(id => RECIPE_DB.find(r => r.id === id) || LOWCAL_RECIPES.find(r => r.id === id)).filter(Boolean);
    listHTML = `<div class="favorite-list">` + favRecipes.map(r => {
      const isLowcal = r.id >= 200;
      const detailFn = isLowcal ? 'viewLowcalDetail' : 'viewRecipeDetail';
      return `
      <div class="fav-recipe-item">
        <span class="fav-emoji" onclick="${detailFn}(${r.id}); this.closest('.modal-overlay').remove();">${r.emoji}</span>
        <div class="fav-info" onclick="${detailFn}(${r.id}); this.closest('.modal-overlay').remove();">
          <div class="fav-name">${r.name}</div>
          <div class="fav-meta">${r.difficulty} · ${r.time} · ${r.cal}</div>
        </div>
        <button class="fav-remove" onclick="event.stopPropagation(); removeFavorite(${r.id});" title="取消收藏">✕</button>
      </div>
    `}).join('') + `</div>`;
  }

  overlay.innerHTML = `
    <div class="modal-dialog" style="position:relative; max-width:560px;">
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">✕</button>
      <div class="modal-title">❤️ 我的收藏</div>
      ${listHTML}
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  const onEsc = (e) => { if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onEsc); } };
  document.addEventListener('keydown', onEsc);
}

function removeFavorite(recipeId) {
  let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
  favorites = favorites.filter(id => id !== recipeId);
  localStorage.setItem('favorites', JSON.stringify(favorites));
  localStorage.setItem('favCount', favorites.length.toString());
  loadProfileStats();
  // 刷新收藏弹窗
  const overlay = document.querySelector('.modal-overlay');
  if (overlay) overlay.remove();
  showFavoritesModal();
  showToast('已取消收藏');
}

// ============ 头部搜索（菜谱页）============
function headerSearchRecipes() {
  const query = document.getElementById('headerSearch');
  if (!query) return;
  const q = query.value.trim().toLowerCase();
  const list = document.getElementById('recipeList');
  if (!list) return;

  if (!q) {
    // 恢复当前筛选
    if (currentFilter === 'all') {
      renderRecipes(RECIPE_DB, list);
    } else {
      renderRecipes(RECIPE_DB.filter(r => r.category === currentFilter || r.tags.includes(currentFilter)), list);
    }
    return;
  }

  const filtered = RECIPE_DB.filter(r =>
    r.name.toLowerCase().includes(q) ||
    r.desc.toLowerCase().includes(q) ||
    r.tags.some(t => t.toLowerCase().includes(q)) ||
    r.ingredients.some(i => i.toLowerCase().includes(q))
  );
  renderRecipes(filtered, list);
}

// ============ 流行搜索 ============
function trackRecipeClick(recipeId) {
  let clicks = JSON.parse(localStorage.getItem('recipeClicks') || '{}');
  clicks[recipeId] = (clicks[recipeId] || 0) + 1;
  localStorage.setItem('recipeClicks', JSON.stringify(clicks));
}

function loadPopularSearches() {
  const container = document.getElementById('popularTags');
  if (!container) return;
  const section = document.getElementById('popularSection');
  if (!section) return;

  let clicks = JSON.parse(localStorage.getItem('recipeClicks') || '{}');
  const entries = Object.entries(clicks).sort((a, b) => b[1] - a[1]);

  if (entries.length === 0) {
    // 默认显示一些推荐
    const defaults = [
      { id: 3, name: '番茄炒蛋' },
      { id: 15, name: '回锅肉' },
      { id: 9, name: '麻婆豆腐' },
      { id: 8, name: '糖醋排骨' },
      { id: 4, name: '青椒肉丝' },
    ];
    container.innerHTML = defaults.map(d => `
      <span class="popular-tag" onclick="viewRecipeDetail(${d.id})">🔥 ${d.name}</span>
    `).join('');
    section.style.display = 'block';
    return;
  }

  if (entries.length === 0) { section.style.display = 'none'; return; }

  const topIds = entries.slice(0, 5).map(e => parseInt(e[0]));
  const topRecipes = topIds.map(id => RECIPE_DB.find(r => r.id === id)).filter(Boolean);

  if (topRecipes.length === 0) { section.style.display = 'none'; return; }

  section.style.display = 'block';
  container.innerHTML = topRecipes.map((r, i) => `
    <span class="popular-tag" onclick="viewRecipeDetail(${r.id})">
      ${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '🔥'} ${r.name}
      ${i < 3 ? `<span class="hot-badge">热</span>` : ''}
    </span>
  `).join('');
}

// ============ 低卡专区（50道）============
const LOWCAL_RECIPES = [
  // ===== 早餐 (10) =====
  { id: 201, name: '燕麦酸奶杯', emoji: '🥛', category: '早餐', tags: ['低卡', '高纤维'], imgClass: 'lowcal', desc: '高纤维高蛋白，5分钟搞定的营养早餐', time: '5分钟', cal: '220千卡', difficulty: '创造模式',
    ingredients: ['燕麦', '酸奶'], tools: [], steps: ['杯底铺一层燕麦。', '倒入酸奶没过燕麦。', '铺上喜欢的水果（蓝莓、香蕉等）。', '冷藏过夜或直接食用。'], tips: '隔夜冷藏后燕麦更软糯，口感更好。' },
  { id: 202, name: '完美水煮蛋', emoji: '🥚', category: '早餐', tags: ['低卡', '高蛋白', '快手'], imgClass: 'lowcal', desc: '蛋白嫩滑，蛋黄恰到好处', time: '10分钟', cal: '75千卡', difficulty: '创造模式',
    ingredients: ['鸡蛋'], tools: ['炒锅'], steps: ['鸡蛋冷水下锅，水要没过鸡蛋。', '大火煮开后转中火，计时6分钟（溏心）或8分钟（全熟）。', '捞出放入冷水浸泡2分钟。', '剥壳即可。'], tips: '冷水下锅不破壳；煮好后立刻过冷水更好剥。' },
  { id: 203, name: '牛油果全麦吐司', emoji: '🥑', category: '早餐', tags: ['低卡', '高纤维'], imgClass: 'lowcal', desc: '健康脂肪+全麦碳水，饱腹感超强', time: '5分钟', cal: '230千卡', difficulty: '创造模式',
    ingredients: ['全麦面包'], tools: ['烤箱'], steps: ['全麦吐司烤至微脆。', '牛油果对半切开，去核挖出果肉。', '用叉子压成泥，加盐和黑胡椒调味。', '抹在吐司上，可加一个水煮蛋。'], tips: '牛油果选表皮深色、轻捏微软的正好。' },
  { id: 204, name: '隔夜奇亚籽布丁', emoji: '🍮', category: '早餐', tags: ['低卡', '高纤维', '甜品'], imgClass: 'lowcal', desc: '富含Omega-3，提前一晚准备超方便', time: '5分钟', cal: '180千卡', difficulty: '创造模式',
    ingredients: [], tools: [], steps: ['杯中加3大勺奇亚籽。', '倒入200ml牛奶或植物奶。', '加一勺蜂蜜或枫糖浆搅匀。', '放入冰箱冷藏过夜。', '早上取出，放上水果即可。'], tips: '奇亚籽和液体比例约1:4，太少会太稠。' },
  { id: 205, name: '蔬菜鸡蛋卷', emoji: '🌯', category: '早餐', tags: ['低卡', '高蛋白'], imgClass: 'lowcal', desc: '蛋白质满满，卷着蔬菜吃更健康', time: '10分钟', cal: '190千卡', difficulty: '创造模式',
    ingredients: ['鸡蛋', '胡萝卜', '菠菜'], tools: ['炒锅'], steps: ['鸡蛋打散加盐。胡萝卜切细丝，菠菜切段。', '平底锅刷薄油，小火倒入蛋液摊平。', '蛋液半凝固时铺上蔬菜。', '用铲子从一边卷起，卷紧。', '煎至表面金黄，切段装盘。'], tips: '火一定要小，蛋皮才不会焦；蔬菜不要放太多否则卷不起来。' },
  { id: 206, name: '南瓜小米糊', emoji: '🎃', category: '早餐', tags: ['低卡', '暖胃'], imgClass: 'lowcal', desc: '暖胃养人，细腻顺滑的冬日早餐', time: '25分钟', cal: '140千卡', difficulty: '创造模式',
    ingredients: [], tools: ['电饭煲'], steps: ['南瓜去皮切小块，小米淘洗干净。', '一起放入电饭煲，加4倍水。', '选择煮粥模式。', '煮好后根据口味加少许盐或代糖。'], tips: '南瓜本身有甜味，不需要加太多糖。' },
  { id: 207, name: '香蕉蛋白松饼', emoji: '🥞', category: '早餐', tags: ['低卡', '高蛋白'], imgClass: 'lowcal', desc: '无面粉无糖，健身党的最爱早餐', time: '10分钟', cal: '210千卡', difficulty: '困难模式',
    ingredients: ['鸡蛋'], tools: ['炒锅'], steps: ['一根熟香蕉用叉子压成泥。', '打入两个鸡蛋搅匀。', '可加一勺蛋白粉增加蛋白质。', '平底锅小火，倒入适量面糊。', '煎至表面起泡翻面，两面金黄即可。'], tips: '香蕉要熟透的（表皮有黑点），更甜更好压泥。' },
  { id: 208, name: '希腊酸奶配莓果', emoji: '🫐', category: '早餐', tags: ['低卡', '高蛋白', '快手'], imgClass: 'lowcal', desc: '高蛋白低糖，莓果抗氧化', time: '3分钟', cal: '160千卡', difficulty: '创造模式',
    ingredients: [], tools: [], steps: ['碗中盛入希腊酸奶。', '放上新鲜蓝莓、草莓、树莓。', '撒少许坚果碎增加口感。', '淋一点点蜂蜜即可。'], tips: '选原味希腊酸奶，果味酸奶含糖量太高。' },
  { id: 209, name: '蒸紫薯', emoji: '🍠', category: '早餐', tags: ['低卡', '高纤维', '快手'], imgClass: 'lowcal', desc: '天然甜味，花青素满满，蒸一蒸就好', time: '20分钟', cal: '120千卡', difficulty: '创造模式',
    ingredients: ['红薯'], tools: ['蒸锅'], steps: ['紫薯洗净，不去皮。', '放入蒸锅，水开后蒸15-20分钟。', '筷子能轻松扎透就熟了。', '剥皮食用。'], tips: '紫薯比红薯更甜但热量更低，减脂首选。' },
  { id: 210, name: '菠菜蘑菇烘蛋', emoji: '🍳', category: '早餐', tags: ['低卡', '高蛋白', '高纤维'], imgClass: 'lowcal', desc: '一锅出，蛋白质和蔬菜一步到位', time: '15分钟', cal: '200千卡', difficulty: '创造模式',
    ingredients: ['鸡蛋', '菠菜'], tools: ['烤箱'], steps: ['菠菜切段，蘑菇切片。', '锅中少油炒软菠菜和蘑菇，加盐和黑胡椒。', '将炒好的蔬菜铺在烤碗中。', '打两个鸡蛋在上面。', '放入烤箱180°C烤10-12分钟至蛋白凝固。'], tips: '喜欢流心蛋就烤8分钟，全熟就烤12分钟。' },

  // ===== 午餐 (15) =====
  { id: 211, name: '西兰花炒虾仁', emoji: '🥦', category: '午餐', tags: ['低卡', '高蛋白'], imgClass: 'lowcal', desc: '鲜香脆嫩，营养均衡', time: '10分钟', cal: '150千卡', difficulty: '创造模式',
    ingredients: ['西兰花', '虾仁'], tools: ['炒锅'], steps: ['西兰花掰小朵焯水1分钟。', '虾仁加料酒、盐、淀粉腌制。', '热锅少油，虾仁滑炒至变色。', '加入西兰花翻炒，加蒜末、盐调味出锅。'], tips: '西兰花焯水时加一点盐和油，颜色更翠绿。' },
  { id: 212, name: '黄瓜炒蛋', emoji: '🥒', category: '午餐', tags: ['低卡', '快手'], imgClass: 'lowcal', desc: '清爽脆嫩，3分钟搞定的快手菜', time: '5分钟', cal: '130千卡', difficulty: '创造模式',
    ingredients: ['黄瓜', '鸡蛋'], tools: ['炒锅'], steps: ['黄瓜切片，鸡蛋打散加盐。', '热锅下油，炒熟鸡蛋盛出。', '锅中下黄瓜片翻炒1分钟。', '倒回鸡蛋，加盐调味出锅。'], tips: '黄瓜不要炒太久，保持脆爽口感。' },
  { id: 213, name: '清蒸鲈鱼', emoji: '🐟', category: '午餐', tags: ['低卡', '高蛋白', '硬菜'], imgClass: 'lowcal', desc: '鲜嫩无比，原汁原味', time: '25分钟', cal: '200千卡', difficulty: '困难模式',
    ingredients: ['鱼肉'], tools: ['蒸锅'], steps: ['鱼身划几刀，抹盐和料酒腌制10分钟。', '盘中铺姜片葱段，放上鱼。', '蒸锅水开后放入，大火蒸8-10分钟。', '倒掉盘中蒸出的汤汁。', '铺上葱丝姜丝，淋热油。', '最后淋蒸鱼豉油即可。'], tips: '一斤左右的鱼蒸8分钟正好，大了加2-3分钟。' },
  { id: 214, name: '鸡胸肉时蔬沙拉', emoji: '🥗', category: '午餐', tags: ['低卡', '高蛋白', '高纤维'], imgClass: 'lowcal', desc: '高蛋白高纤维，完美减脂午餐', time: '15分钟', cal: '240千卡', difficulty: '创造模式',
    ingredients: ['鸡肉', '黄瓜', '玉米'], tools: ['炒锅'], steps: ['鸡胸肉加盐和黑胡椒，少油煎熟。', '放凉后切薄片。', '生菜铺底，放上小番茄、黄瓜片、玉米粒。', '放上鸡肉片。', '淋油醋汁（橄榄油+醋+盐+黑胡椒）。'], tips: '鸡胸肉不要煎太久，每面3-4分钟即可保持多汁。' },
  { id: 215, name: '番茄蔬菜牛肉汤', emoji: '🍲', category: '午餐', tags: ['低卡', '高蛋白', '暖胃'], imgClass: 'lowcal', desc: '酸甜浓郁，牛肉软烂，一碗管饱', time: '40分钟', cal: '240千卡', difficulty: '困难模式',
    ingredients: ['番茄', '牛肉', '胡萝卜', '土豆'], tools: ['炒锅'], steps: ['牛肉切块焯水。番茄切块。', '锅中少油，炒软番茄出汁。', '加入牛肉块、胡萝卜块翻炒。', '加水没过食材，大火烧开转小火。', '炖30分钟，加盐和黑胡椒调味。'], tips: '用牛腩部位更嫩，番茄多放几个汤汁更浓。' },
  { id: 216, name: '蒜蓉粉丝蒸虾', emoji: '🍤', category: '午餐', tags: ['低卡', '高蛋白', '快手'], imgClass: 'lowcal', desc: '蒜香扑鼻，虾肉鲜甜弹牙', time: '15分钟', cal: '160千卡', difficulty: '创造模式',
    ingredients: ['虾仁'], tools: ['蒸锅'], steps: ['虾开背去虾线，粉丝泡软。', '盘中铺粉丝，摆上虾。', '蒜末用少许油炒香，铺在虾上。', '上蒸锅大火蒸5分钟。', '出锅淋少许蒸鱼豉油和热油。'], tips: '蒸的时间不要超过6分钟，否则虾肉会老。' },
  { id: 217, name: '烤三文鱼配芦笋', emoji: '🐟', category: '午餐', tags: ['低卡', '高蛋白', 'Omega3'], imgClass: 'lowcal', desc: '富含Omega-3，健康美味一步到位', time: '20分钟', cal: '250千卡', difficulty: '困难模式',
    ingredients: ['鱼肉'], tools: ['烤箱'], steps: ['三文鱼用盐、黑胡椒、柠檬汁腌制10分钟。', '芦笋去老根。', '烤盘铺锡纸，放三文鱼和芦笋。', '淋少许橄榄油。', '烤箱200°C烤12-15分钟。'], tips: '三文鱼不要烤太久，中心微粉最嫩。' },
  { id: 218, name: '藜麦鸡胸能量碗', emoji: '🍚', category: '午餐', tags: ['低卡', '高蛋白', '高纤维'], imgClass: 'lowcal', desc: '超级食物藜麦+鸡胸，减脂增肌标配', time: '25分钟', cal: '240千卡', difficulty: '困难模式',
    ingredients: ['鸡肉', '玉米', '黄瓜'], tools: ['炒锅'], steps: ['藜麦淘洗后加水煮15分钟至发芽。', '鸡胸肉加盐和黑胡椒煎熟切片。', '碗中盛藜麦饭。', '摆上鸡肉、玉米粒、黄瓜丁、小番茄。', '淋柠檬汁和少许橄榄油。'], tips: '藜麦煮到白色小芽出来就熟了，沥干水分再用。' },
  { id: 219, name: '豆腐蔬菜煲', emoji: '🫘', category: '午餐', tags: ['低卡', '素菜', '高蛋白'], imgClass: 'lowcal', desc: '豆腐嫩滑，蔬菜清甜，暖心暖胃', time: '20分钟', cal: '180千卡', difficulty: '创造模式',
    ingredients: ['豆腐', '白菜', '胡萝卜'], tools: ['炒锅'], steps: ['豆腐切块，白菜切段，胡萝卜切片。', '锅中加少许油，炒香姜片。', '加入胡萝卜和白菜翻炒。', '加水和豆腐，大火烧开。', '小火煮10分钟，加盐和生抽调味。'], tips: '豆腐用嫩豆腐口感更好，但不要频繁翻动。' },
  { id: 220, name: '柠檬香草鸡胸', emoji: '🍋', category: '午餐', tags: ['低卡', '高蛋白', '清新'], imgClass: 'lowcal', desc: '柠檬清香，鸡胸不柴，减脂餐天花板', time: '20分钟', cal: '180千卡', difficulty: '创造模式',
    ingredients: ['鸡肉'], tools: ['炒锅'], steps: ['鸡胸肉用刀背拍松。', '加柠檬汁、蒜末、迷迭香、盐腌制20分钟。', '平底锅少油，中火每面煎4分钟。', '煎至两面金黄，切片装盘。', '挤少许新鲜柠檬汁在上面。'], tips: '腌制时间越长越入味，可以前一晚腌好放冰箱。' },
  { id: 221, name: '蒜香西兰花', emoji: '🥦', category: '午餐', tags: ['低卡', '素菜', '快手'], imgClass: 'lowcal', desc: '简单调味，突出西兰花本身的鲜美', time: '8分钟', cal: '80千卡', difficulty: '创造模式',
    ingredients: ['西兰花'], tools: ['炒锅'], steps: ['西兰花掰小朵焯水1分钟。', '蒜切薄片。', '锅中少油，小火煸香蒜片至微黄。', '放入西兰花大火快炒。', '加盐调味，翻匀出锅。'], tips: '蒜片煸到金黄但不能焦，焦了会苦。' },
  { id: 222, name: '番茄鸡肉魔芋面', emoji: '🍝', category: '午餐', tags: ['低卡', '高蛋白', '低碳水'], imgClass: 'lowcal', desc: '魔芋面几乎零卡，搭配鸡肉番茄超满足', time: '15分钟', cal: '200千卡', difficulty: '困难模式',
    ingredients: ['番茄', '鸡肉'], tools: ['炒锅'], steps: ['魔芋面开水烫2分钟去味沥干。', '鸡胸肉切丁，番茄切块。', '锅中少油炒鸡肉丁至变色。', '加番茄炒出汁，加少许水。', '放入魔芋面翻炒均匀，加盐和黑胡椒。'], tips: '魔芋面一定要先烫过去掉碱味，否则影响口感。' },
  { id: 223, name: '蒸鳕鱼配时蔬', emoji: '🐟', category: '午餐', tags: ['低卡', '高蛋白', '清淡'], imgClass: 'lowcal', desc: '鳕鱼肉质细嫩，清蒸最鲜美', time: '15分钟', cal: '170千卡', difficulty: '创造模式',
    ingredients: ['鱼肉', '西兰花', '胡萝卜'], tools: ['蒸锅'], steps: ['鳕鱼抹盐和料酒腌制5分钟。', '盘中铺姜片，放上鳕鱼。', '周围放西兰花和胡萝卜片。', '上蒸锅大火蒸8分钟。', '出锅倒掉汁水，淋少许蒸鱼豉油。'], tips: '鳕鱼很嫩，蒸的时间不要超过10分钟。' },
  { id: 224, name: '香菇滑鸡', emoji: '🍗', category: '午餐', tags: ['低卡', '高蛋白', '下饭'], imgClass: 'lowcal', desc: '鸡肉嫩滑，香菇鲜香，低油版经典菜', time: '20分钟', cal: '220千卡', difficulty: '创造模式',
    ingredients: ['鸡肉'], tools: ['炒锅'], steps: ['鸡腿肉去骨切块，加生抽、料酒、淀粉腌制。', '香菇切片。', '热锅少油，下鸡肉滑炒至变色。', '加入香菇翻炒，加少许水焖3分钟。', '加蚝油调味，勾薄芡出锅。'], tips: '用鸡腿肉比鸡胸肉更嫩滑，去皮可以减少脂肪。' },
  { id: 225, name: '低脂版麻辣拌', emoji: '🥘', category: '午餐', tags: ['低卡', '麻辣', '高纤维'], imgClass: 'lowcal', desc: '麻辣鲜香，蔬菜吃到饱也不怕胖', time: '20分钟', cal: '230千卡', difficulty: '困难模式',
    ingredients: ['白菜', '西兰花', '豆腐', '鸡肉'], tools: ['炒锅'], steps: ['各种蔬菜切好，鸡胸肉切薄片。', '锅中烧水，分别焯熟各种食材。', '调酱汁：蒜末、生抽、醋、辣椒油、花椒油、代糖。', '沥干的食材放入大碗。', '浇上酱汁拌匀，撒芝麻和香菜。'], tips: '控制辣椒油的量是关键，一勺就够了；多放醋可以提味。' },

  // ===== 晚餐 (15) =====
  { id: 226, name: '蒜蓉菠菜', emoji: '🥬', category: '晚餐', tags: ['低卡', '素菜', '快手'], imgClass: 'lowcal', desc: '蒜香浓郁，30秒出锅的简单健康菜', time: '5分钟', cal: '80千卡', difficulty: '创造模式',
    ingredients: ['菠菜'], tools: ['炒锅'], steps: ['菠菜洗净，蒜切末。', '锅中水烧开，菠菜焯水10秒捞出。', '热锅少油，爆香蒜末。', '放入菠菜快速翻炒，加盐调味。'], tips: '菠菜焯水去除草酸，时间要短保持脆嫩。' },
  { id: 227, name: '番茄蛋花汤', emoji: '🍅', category: '晚餐', tags: ['低卡', '汤羹', '快手'], imgClass: 'lowcal', desc: '酸甜开胃，暖心暖胃的家常汤', time: '10分钟', cal: '90千卡', difficulty: '创造模式',
    ingredients: ['番茄', '鸡蛋'], tools: ['炒锅'], steps: ['番茄切小块，鸡蛋打散。', '锅中少油炒软番茄出汁。', '加适量水烧开煮3分钟。', '转小火，沿筷子慢慢淋入蛋液。', '蛋花浮起后加盐、香油、葱花。'], tips: '淋蛋液时用筷子引流，蛋花更细更漂亮。' },
  { id: 228, name: '凉拌鸡丝', emoji: '🍗', category: '晚餐', tags: ['低卡', '高蛋白', '凉菜'], imgClass: 'lowcal', desc: '酸辣开胃，低脂高蛋白的减脂晚餐', time: '15分钟', cal: '180千卡', difficulty: '创造模式',
    ingredients: ['鸡肉', '黄瓜'], tools: ['炒锅'], steps: ['鸡胸肉冷水下锅加姜片料酒煮熟。', '捞出放凉，用手撕成细丝。', '黄瓜切丝，和鸡丝一起放入碗中。', '蒜末、生抽、醋、辣椒油、花椒油调汁。', '浇上酱汁，撒芝麻和香菜。'], tips: '鸡胸肉用筷子能扎透就关火，余温焖熟更嫩。' },
  { id: 229, name: '冬瓜虾仁汤', emoji: '🍈', category: '晚餐', tags: ['低卡', '汤羹', '消肿'], imgClass: 'lowcal', desc: '清淡鲜美，冬瓜消肿，虾仁高蛋白', time: '15分钟', cal: '90千卡', difficulty: '创造模式',
    ingredients: ['虾仁'], tools: ['炒锅'], steps: ['冬瓜去皮切片，虾仁加料酒腌制。', '锅中加水烧开，放入冬瓜片。', '煮5分钟至冬瓜变透明。', '放入虾仁煮至变色。', '加盐和少许白胡椒粉，撒葱花。'], tips: '冬瓜不要煮太久，透明就可以了，太烂没口感。' },
  { id: 230, name: '嫩滑蒸蛋羹', emoji: '🥚', category: '晚餐', tags: ['低卡', '高蛋白', '快手'], imgClass: 'lowcal', desc: '如布丁般嫩滑，入口即化的温柔料理', time: '12分钟', cal: '120千卡', difficulty: '困难模式',
    ingredients: ['鸡蛋'], tools: ['蒸锅'], steps: ['两个鸡蛋打散，加1.5倍温水搅匀。', '过筛去掉泡沫和蛋筋。', '碗上盖保鲜膜，扎几个小孔。', '水开后放入，小火蒸10分钟。', '淋少许生抽和香油。'], tips: '一定要过筛和盖保鲜膜，这是嫩滑的关键；全程小火。' },
  { id: 231, name: '凉拌木耳黄瓜', emoji: '🥒', category: '晚餐', tags: ['低卡', '凉菜', '高纤维'], imgClass: 'lowcal', desc: '脆爽开胃，木耳清肠，黄瓜补水', time: '10分钟', cal: '70千卡', difficulty: '创造模式',
    ingredients: ['黄瓜'], tools: ['炒锅'], steps: ['干木耳泡发后焯水2分钟，过凉水。', '黄瓜拍碎切段。', '调汁：蒜末、生抽、醋、香油、盐。', '所有食材放入碗中，浇汁拌匀。', '冷藏10分钟更爽口。'], tips: '木耳泡发不要超过2小时，太久会产生毒素。' },
  { id: 232, name: '番茄金针菇汤', emoji: '🍄', category: '晚餐', tags: ['低卡', '汤羹', '高纤维'], imgClass: 'lowcal', desc: '酸甜浓郁，金针菇增加饱腹感', time: '15分钟', cal: '85千卡', difficulty: '创造模式',
    ingredients: ['番茄'], tools: ['炒锅'], steps: ['番茄切块，金针菇去根撕开。', '锅中少油炒软番茄出汁。', '加适量水烧开。', '放入金针菇煮3分钟。', '加盐调味，淋少许香油。'], tips: '番茄炒出红油再加水，汤色更红亮。' },
  { id: 233, name: '蒜蓉炒时蔬', emoji: '🥬', category: '晚餐', tags: ['低卡', '素菜', '快手'], imgClass: 'lowcal', desc: '任意时蔬随意搭配，简单健康', time: '8分钟', cal: '70千卡', difficulty: '创造模式',
    ingredients: ['菠菜', '白菜'], tools: ['炒锅'], steps: ['选择任意绿叶蔬菜洗净切段。', '蒜切末。', '热锅少油，爆香蒜末。', '放入蔬菜大火快炒1-2分钟。', '加盐调味出锅。'], tips: '绿叶菜不要炒太久，变色就熟了，保持脆嫩。' },
  { id: 234, name: '白菜豆腐汤', emoji: '🥬', category: '晚餐', tags: ['低卡', '汤羹', '素菜'], imgClass: 'lowcal', desc: '一清二白，最简单的养生汤', time: '10分钟', cal: '80千卡', difficulty: '创造模式',
    ingredients: ['白菜', '豆腐'], tools: ['炒锅'], steps: ['白菜切段，豆腐切块。', '锅中加水烧开，放入豆腐。', '煮3分钟后加入白菜。', '白菜煮软后加盐和少许白胡椒粉。', '滴几滴香油出锅。'], tips: '豆腐先下锅煮一会儿更入味，汤也更白。' },
  { id: 235, name: '凉拌海带丝', emoji: '🌿', category: '晚餐', tags: ['低卡', '凉菜', '高碘'], imgClass: 'lowcal', desc: '爽脆可口，富含碘和膳食纤维', time: '10分钟', cal: '60千卡', difficulty: '创造模式',
    ingredients: [], tools: [], steps: ['海带丝洗净焯水2分钟，过凉水沥干。', '蒜末、生抽、醋、香油、辣椒油调汁。', '倒入海带丝中拌匀。', '撒白芝麻和少许糖提鲜。'], tips: '海带丝焯水时间不宜长，否则不爽脆。' },
  { id: 236, name: '蒸茄子配蒜泥', emoji: '🍆', category: '晚餐', tags: ['低卡', '素菜', '凉菜'], imgClass: 'lowcal', desc: '软糯茄子配蒜泥酱汁，简单又美味', time: '15分钟', cal: '95千卡', difficulty: '创造模式',
    ingredients: ['茄子'], tools: ['蒸锅'], steps: ['茄子洗净切长条。', '放入蒸锅大火蒸10分钟。', '调酱汁：蒜泥、生抽、醋、香油。', '茄子出锅沥干水分。', '淋上酱汁，撒葱花。'], tips: '蒸茄子会出水，倒掉多余水分再淋酱更入味。' },
  { id: 237, name: '虾仁蔬菜沙拉', emoji: '🥗', category: '晚餐', tags: ['低卡', '高蛋白', '生食'], imgClass: 'lowcal', desc: '清爽高蛋白，晚餐吃沙拉轻盈不负担', time: '10分钟', cal: '160千卡', difficulty: '创造模式',
    ingredients: ['虾仁', '黄瓜', '玉米'], tools: [], steps: ['虾仁焯水至变色捞出放凉。', '生菜撕碎铺底。', '放上虾仁、小番茄、黄瓜片、玉米粒。', '淋柠檬汁+橄榄油+盐+黑胡椒。'], tips: '沙拉酱热量很高，用油醋汁替代减少100+千卡。' },
  { id: 238, name: '番茄炖豆腐', emoji: '🍅', category: '晚餐', tags: ['低卡', '素菜', '高蛋白'], imgClass: 'lowcal', desc: '酸甜软嫩，豆腐吸饱了番茄汤汁', time: '15分钟', cal: '150千卡', difficulty: '创造模式',
    ingredients: ['番茄', '豆腐'], tools: ['炒锅'], steps: ['番茄切块，豆腐切块。', '锅中少油炒软番茄出汁。', '加适量水，放入豆腐。', '小火炖8分钟让豆腐入味。', '加盐调味，勾薄芡出锅。'], tips: '炖的时候不要频繁翻动，豆腐容易碎。' },
  { id: 239, name: '白灼菜心', emoji: '🥬', category: '晚餐', tags: ['低卡', '素菜', '粤菜'], imgClass: 'lowcal', desc: '粤式经典，菜心清甜，原汁原味', time: '5分钟', cal: '55千卡', difficulty: '创造模式',
    ingredients: [], tools: ['炒锅'], steps: ['菜心洗净，切去老根。', '锅中烧开水，加少许盐和油。', '放入菜心焯烫1分钟。', '捞出沥干装盘。', '淋少许生抽和热油。'], tips: '焯水时加油和盐能让青菜更翠绿。' },
  { id: 240, name: '紫菜虾皮汤', emoji: '🍲', category: '晚餐', tags: ['低卡', '汤羹', '补钙'], imgClass: 'lowcal', desc: '极简食材，极鲜味道，补钙又低卡', time: '5分钟', cal: '35千卡', difficulty: '创造模式',
    ingredients: [], tools: ['炒锅'], steps: ['紫菜撕碎放入碗中，加一小把虾皮。', '锅中水烧开。', '将开水冲入放了紫菜和虾皮的碗中。', '加少许盐和香油。', '撒葱花即可。'], tips: '紫菜用开水冲即可，不需要煮，否则失去鲜味。' },

  // ===== 零食/小食 (10) =====
  { id: 241, name: '紫薯燕麦能量饼', emoji: '🍠', category: '零食', tags: ['低卡', '高纤维', '烘焙'], imgClass: 'lowcal', desc: '无油无糖，健康解馋的能量小饼', time: '25分钟', cal: '160千卡', difficulty: '困难模式',
    ingredients: ['红薯', '燕麦'], tools: ['烤箱'], steps: ['紫薯蒸熟压成泥。', '加入燕麦片和少许牛奶拌匀。', '揉成小饼状放在烤盘上。', '烤箱180°C烤15分钟。', '取出放凉即可。'], tips: '紫薯泥不要太湿，否则不容易成型；可以加一点坚果碎。' },
  { id: 242, name: '烤羽衣甘蓝脆片', emoji: '🥬', category: '零食', tags: ['低卡', '高纤维', '烘焙'], imgClass: 'lowcal', desc: '比薯片健康100倍的酥脆零食', time: '15分钟', cal: '80千卡', difficulty: '创造模式',
    ingredients: [], tools: ['烤箱'], steps: ['羽衣甘蓝洗净彻底沥干水分。', '撕成小片，去掉硬茎。', '加少许橄榄油和盐抓匀。', '平铺在烤盘上，不要重叠。', '烤箱150°C烤10-12分钟至酥脆。'], tips: '水分一定要擦干，否则烤不脆；低温慢烤是酥脆的关键。' },
  { id: 243, name: '酸奶水果冻', emoji: '🍧', category: '零食', tags: ['低卡', '甜品', '免烤'], imgClass: 'lowcal', desc: '自制低糖冰淇淋替代品，清爽无负担', time: '5分钟', cal: '120千卡', difficulty: '创造模式',
    ingredients: [], tools: [], steps: ['希腊酸奶加少许蜂蜜搅匀。', '拌入切碎的草莓和蓝莓。', '倒入冰棒模具或小杯中。', '插入冰棒棍，冷冻4小时以上。', '取出脱模即可。'], tips: '用希腊酸奶比普通酸奶更浓稠，冻出来口感更像冰淇淋。' },
  { id: 244, name: '自制鹰嘴豆泥', emoji: '🫘', category: '零食', tags: ['低卡', '高蛋白', '高纤维'], imgClass: 'lowcal', desc: '中东经典蘸酱，配蔬菜条超健康', time: '10分钟', cal: '140千卡', difficulty: '创造模式',
    ingredients: [], tools: [], steps: ['罐头鹰嘴豆沥干水分。', '放入搅拌机，加柠檬汁、蒜、芝麻酱。', '加少许水和橄榄油。', '搅打至顺滑。', '加盐和孜然粉调味，配黄瓜条和胡萝卜条食用。'], tips: '加一点冰水搅打会更顺滑；表面淋一点橄榄油和红椒粉更好看。' },
  { id: 245, name: '苹果燕麦能量球', emoji: '🍎', category: '零食', tags: ['低卡', '高纤维', '免烤'], imgClass: 'lowcal', desc: '一口一个，运动前后补充能量', time: '15分钟', cal: '150千卡', difficulty: '创造模式',
    ingredients: ['燕麦'], tools: [], steps: ['苹果擦成泥（带皮）。', '加入燕麦片、少许肉桂粉。', '拌匀后静置5分钟让燕麦吸水。', '搓成小圆球。', '冷藏30分钟定型。'], tips: '苹果泥本身有甜味和粘性，不需要额外加糖或油。' },
  { id: 246, name: '黑豆健康布朗尼', emoji: '🍫', category: '零食', tags: ['低卡', '高蛋白', '烘焙'], imgClass: 'lowcal', desc: '用黑豆做的布朗尼？难以置信的美味！', time: '30分钟', cal: '180千卡', difficulty: '地狱模式',
    ingredients: [], tools: ['烤箱'], steps: ['一罐黑豆沥干冲净。', '黑豆+可可粉+鸡蛋+代糖放入搅拌机。', '搅打成细腻的面糊。', '倒入烤盘抹平。', '烤箱175°C烤20分钟，放凉切块。'], tips: '黑豆一定要打到完全顺滑，吃不出豆味的才成功。放凉后口感更好。' },
  { id: 247, name: '一根香蕉冰淇淋', emoji: '🍌', category: '零食', tags: ['低卡', '甜品', '免烤'], imgClass: 'lowcal', desc: '只用一根香蕉的神奇冰淇淋，无添加糖', time: '5分钟', cal: '105千卡', difficulty: '创造模式',
    ingredients: [], tools: [], steps: ['熟透的香蕉去皮切片。', '放入冷冻室冻硬（至少4小时）。', '取出放入搅拌机。', '搅打至顺滑奶油状。', '立即食用或再冻30分钟挖球。'], tips: '香蕉要熟透的（皮上有黑点），冻香蕉搅打时不需要加任何液体。' },
  { id: 248, name: '五香烤南瓜籽', emoji: '🎃', category: '零食', tags: ['低卡', '高蛋白', '烘焙'], imgClass: 'lowcal', desc: '南瓜籽别扔！烤一烤就是健康零食', time: '20分钟', cal: '130千卡', difficulty: '创造模式',
    ingredients: [], tools: ['烤箱'], steps: ['南瓜籽洗净去掉瓜瓤。', '沥干水分，加少许盐和五香粉拌匀。', '平铺在烤盘上。', '烤箱160°C烤10-15分钟。', '中途翻动一次，烤至金黄酥脆。'], tips: '南瓜籽一定要沥干，湿的烤不脆；低温慢烤不会焦。' },
  { id: 249, name: '黄瓜条配希腊酸奶酱', emoji: '🥒', category: '零食', tags: ['低卡', '生食', '快手'], imgClass: 'lowcal', desc: '清脆黄瓜蘸浓郁酸奶酱，零罪恶感零食', time: '5分钟', cal: '80千卡', difficulty: '创造模式',
    ingredients: ['黄瓜'], tools: [], steps: ['黄瓜切成长条。', '希腊酸奶加蒜末、盐、莳萝或薄荷碎。', '挤一点柠檬汁搅匀。', '用黄瓜条蘸酱食用。'], tips: '酱里加一点柠檬皮屑，香气提升一个档次。' },
  { id: 250, name: '椰香能量棒', emoji: '🥥', category: '零食', tags: ['低卡', '高纤维', '免烤'], imgClass: 'lowcal', desc: '椰子+坚果+燕麦，嚼劲十足的能量棒', time: '15分钟', cal: '190千卡', difficulty: '困难模式',
    ingredients: ['燕麦'], tools: [], steps: ['椰枣去核用热水泡软。', '椰枣+杏仁+椰子碎放入搅拌机打碎。', '加入燕麦片和少许椰子油拌匀。', '压入铺了油纸的模具中压紧。', '冷藏2小时以上，取出切条。'], tips: '一定要压紧实，否则切的时候会散；冷藏时间越长越硬。' },
];

let currentLowcalFilter = 'all';

function loadLowcalList() {
  const list = document.getElementById('lowcalList');
  if (!list) return;
  trackLowcalView();
  renderLowcalRecipes(LOWCAL_RECIPES, list);
}

function renderLowcalRecipes(recipes, container) {
  const emptyState = document.getElementById('emptyState');
  if (recipes.length === 0) {
    container.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
    return;
  }
  if (emptyState) emptyState.style.display = 'none';

  const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');

  container.innerHTML = recipes.map(r => {
    const isFav = favorites.includes(r.id);
    return `
    <div class="recipe-card" data-id="${r.id}">
      <div class="card-img ${r.imgClass}" onclick="viewLowcalDetail(${r.id})">
        <span style="font-size:3.5rem;">${r.emoji}</span>
        <span class="cal-tag">🔥 ${r.cal}</span>
        <button class="fav-btn ${isFav ? 'favorited' : ''}" onclick="event.stopPropagation(); toggleLowcalFavorite(${r.id}, this);" title="${isFav ? '取消收藏' : '收藏'}">
          ${isFav ? '❤️' : '🤍'}
        </button>
      </div>
      <div class="card-body" onclick="viewLowcalDetail(${r.id})">
        <h3>${r.name}</h3>
        <p class="card-desc">${r.desc}</p>
        <div class="card-tags">
          <span class="diff-${r.difficulty === '创造模式' ? 'easy' : r.difficulty === '困难模式' ? 'hard' : 'hell'}">${r.difficulty}</span>
          ${r.tags.map(t => `<span>${t}</span>`).join('')}
          <span>⏱ ${r.time}</span>
        </div>
      </div>
    </div>
  `}).join('');
}

function setLowcalFilter(filter, el) {
  currentLowcalFilter = filter;
  document.querySelectorAll('#lowcalFilter .filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');

  const list = document.getElementById('lowcalList');
  if (filter === 'all') {
    renderLowcalRecipes(LOWCAL_RECIPES, list);
  } else {
    renderLowcalRecipes(LOWCAL_RECIPES.filter(r => r.category === filter), list);
  }
}

// 低卡菜谱详情
function viewLowcalDetail(id) {
  const recipe = LOWCAL_RECIPES.find(r => r.id === id);
  if (!recipe) return;

  const diffEmoji = recipe.difficulty === '创造模式' ? '✨' : recipe.difficulty === '困难模式' ? '🔥' : '💀';
  const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
  const isFav = favorites.includes(recipe.id);

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal-dialog" style="position:relative;">
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">✕</button>
      <div class="modal-title">${recipe.emoji} ${recipe.name}</div>
      <div class="recipe-meta" style="margin-bottom:14px;">
        <span class="meta-item">⏱ ${recipe.time}</span>
        <span class="meta-item">🔥 ${recipe.cal}</span>
        <span class="meta-item">${diffEmoji} ${recipe.difficulty}</span>
        <span class="meta-item" style="cursor:pointer;" onclick="toggleLowcalFavorite(${recipe.id}); this.textContent='${isFav ? '❤️ 已收藏' : '🤍 收藏'}';">
          ${isFav ? '❤️ 已收藏' : '🤍 收藏'}
        </span>
      </div>
      <div class="recipe-section">
        <h4>📝 食材</h4>
        <p>${recipe.ingredients.length > 0 ? recipe.ingredients.join('、') : '可根据个人喜好搭配'} | 厨具：${recipe.tools.length > 0 ? recipe.tools.join('、') : '无需特殊厨具'}</p>
      </div>
      <div class="recipe-section">
        <h4>👨‍🍳 步骤</h4>
        <ol>${recipe.steps.map(s => `<li>${s}</li>`).join('')}</ol>
      </div>
      <div class="recipe-section">
        <h4>💡 小贴士</h4>
        <p>${recipe.tips}</p>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  const onEsc = (e) => { if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onEsc); } };
  document.addEventListener('keydown', onEsc);
}

// 低卡菜谱收藏
function toggleLowcalFavorite(recipeId, btnEl) {
  let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
  const idx = favorites.indexOf(recipeId);

  if (idx > -1) {
    favorites.splice(idx, 1);
    if (btnEl) { btnEl.classList.remove('favorited'); btnEl.textContent = '🤍'; }
    showToast('已取消收藏');
  } else {
    favorites.push(recipeId);
    if (btnEl) { btnEl.classList.add('favorited'); btnEl.textContent = '❤️'; }
    showToast('❤️ 已加入收藏');
  }

  localStorage.setItem('favorites', JSON.stringify(favorites));
  localStorage.setItem('favCount', favorites.length.toString());
  loadProfileStats();
  checkAchievements();

  // 刷新低卡页卡片
  const list = document.getElementById('lowcalList');
  if (list) {
    if (currentLowcalFilter === 'all') {
      renderLowcalRecipes(LOWCAL_RECIPES, list);
    } else {
      renderLowcalRecipes(LOWCAL_RECIPES.filter(r => r.category === currentLowcalFilter), list);
    }
  }
}

// ============ 个人页统计 ============
function loadProfileStats() {
  const cooked = parseInt(localStorage.getItem('cookedCount') || '0');
  const favs = JSON.parse(localStorage.getItem('favorites') || '[]').length;
  const days = parseInt(localStorage.getItem('dayCount') || '0');

  const cookedEl = document.getElementById('cookedCount');
  const favEl = document.getElementById('favCount');
  const dayEl = document.getElementById('dayCount');

  if (cookedEl) cookedEl.textContent = cooked;
  if (favEl) favEl.textContent = favs;
  if (dayEl) dayEl.textContent = days;

  localStorage.setItem('favCount', favs.toString());
}

function updateCookedCount() {
  let count = parseInt(localStorage.getItem('cookedCount') || '0');
  count++;
  localStorage.setItem('cookedCount', count.toString());
  loadProfileStats();
}

// ============ 设置下拉菜单 ============
function toggleSettingsDropdown(event) {
  event.stopPropagation();
  const dropdown = document.getElementById('settingsDropdown');
  if (!dropdown) return;
  const isVisible = dropdown.style.display === 'block';
  dropdown.style.display = isVisible ? 'none' : 'block';
}

// 点击页面其他地方关闭下拉
document.addEventListener('click', (e) => {
  const dropdown = document.getElementById('settingsDropdown');
  if (!dropdown) return;
  const wrapper = document.querySelector('.settings-wrapper');
  if (wrapper && !wrapper.contains(e.target)) {
    dropdown.style.display = 'none';
  }
});

// ============ 登录/注册 ============
function loadProfileView() {
  const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
  const loggedInView = document.getElementById('loggedInView');
  const loggedOutView = document.getElementById('loggedOutView');

  if (!loggedInView || !loggedOutView) return;

  if (user) {
    loggedInView.style.display = 'block';
    loggedOutView.style.display = 'none';
    document.getElementById('profileName').textContent = user.nickname || user.username;
    document.getElementById('profileId').textContent = 'ID: ' + (user.userId || user.username);
    document.getElementById('profileAvatar').textContent = user.avatar || '🐱';
  } else {
    loggedInView.style.display = 'none';
    loggedOutView.style.display = 'block';
  }
}

function showLoginModal() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'authModal';
  overlay.innerHTML = `
    <div class="modal-dialog" style="position:relative; max-width:400px;">
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">✕</button>
      <div class="modal-title" id="authModalTitle">🔑 登录</div>
      <form class="auth-form" id="authForm" onsubmit="event.preventDefault();">
        <div class="form-group">
          <label>用户名</label>
          <input type="text" id="authUsername" placeholder="请输入用户名" required autocomplete="username">
        </div>
        <div class="form-group">
          <label>密码</label>
          <input type="password" id="authPassword" placeholder="请输入密码（至少4位）" required minlength="4" autocomplete="current-password">
        </div>
        <div class="form-group" id="confirmGroup" style="display:none;">
          <label>确认密码</label>
          <input type="password" id="authConfirm" placeholder="请再次输入密码" minlength="4">
        </div>
        <button type="submit" class="btn-auth-submit" id="authSubmitBtn">登 录</button>
        <div class="auth-switch" id="authSwitch">
          还没有账号？<span onclick="switchAuthMode()">立即注册</span>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);

  // 绑定提交
  document.getElementById('authForm').addEventListener('submit', handleAuthSubmit);

  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  const onEsc = (e) => { if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onEsc); } };
  document.addEventListener('keydown', onEsc);
}

let authMode = 'login'; // 'login' | 'register'

function switchAuthMode() {
  authMode = authMode === 'login' ? 'register' : 'login';
  document.getElementById('authModalTitle').textContent = authMode === 'login' ? '🔑 登录' : '📝 注册';
  document.getElementById('authSubmitBtn').textContent = authMode === 'login' ? '登 录' : '注 册';
  document.getElementById('confirmGroup').style.display = authMode === 'register' ? 'block' : 'none';
  document.getElementById('authSwitch').innerHTML = authMode === 'login'
    ? '还没有账号？<span onclick="switchAuthMode()">立即注册</span>'
    : '已有账号？<span onclick="switchAuthMode()">去登录</span>';
  // 清空
  document.getElementById('authUsername').value = '';
  document.getElementById('authPassword').value = '';
  const confirmEl = document.getElementById('authConfirm');
  if (confirmEl) confirmEl.value = '';
}

function handleAuthSubmit() {
  const username = document.getElementById('authUsername').value.trim();
  const password = document.getElementById('authPassword').value;

  if (!username || !password) {
    showToast('⚠️ 请填写用户名和密码');
    return;
  }
  if (password.length < 4) {
    showToast('⚠️ 密码至少4位');
    return;
  }

  if (authMode === 'register') {
    const confirm = document.getElementById('authConfirm').value;
    if (password !== confirm) {
      showToast('⚠️ 两次密码不一致');
      return;
    }
    // 检查用户名是否已存在
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    if (users[username]) {
      showToast('⚠️ 该用户名已被注册');
      return;
    }
    // 保存用户
    const userId = 'user_' + Date.now().toString(36);
    users[username] = { username, password, userId, nickname: username, avatar: '🐱', createdAt: new Date().toISOString() };
    localStorage.setItem('users', JSON.stringify(users));
    // 自动登录
    localStorage.setItem('currentUser', JSON.stringify(users[username]));
    showToast('✅ 注册成功！欢迎 ' + username);
    checkAchievements();
  } else {
    // 登录
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    const user = users[username];
    if (!user) {
      showToast('⚠️ 用户不存在，请先注册');
      return;
    }
    if (user.password !== password) {
      showToast('⚠️ 密码错误');
      return;
    }
    localStorage.setItem('currentUser', JSON.stringify(user));
    showToast('✅ 登录成功！欢迎回来 ' + username);
    checkAchievements();
  }

  // 关闭弹窗
  const overlay = document.getElementById('authModal');
  if (overlay) overlay.remove();
  // 刷新视图
  loadProfileView();
}

function handleLogout() {
  localStorage.removeItem('currentUser');
  showToast('👋 已退出登录');
  loadProfileView();
}

// ============ 饮食计划 ============
const MEAL_SLOTS = [
  { key: 'breakfast', label: '早餐', emoji: '🌅' },
  { key: 'lunch', label: '午餐', emoji: '☀️' },
  { key: 'dinner', label: '晚餐', emoji: '🌙' },
];
const DAY_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

function getMealPlan() {
  return JSON.parse(localStorage.getItem('mealPlan') || '{}');
}

function saveMealPlan(plan) {
  localStorage.setItem('mealPlan', JSON.stringify(plan));
}

function showMealPlanModal() {
  const plan = getMealPlan();

  // 生成7天×3餐的表格
  let gridHTML = '<div class="meal-plan-week">';
  DAY_LABELS.forEach((day, di) => {
    const isWeekend = di >= 5;
    gridHTML += `<div class="meal-day-col">
      <div class="meal-day-header${isWeekend ? ' weekend' : ''}">${day}</div>`;
    MEAL_SLOTS.forEach(slot => {
      const key = `${di}-${slot.key}`;
      const recipe = plan[key];
      gridHTML += `
      <div class="meal-slot${recipe ? ' filled' : ''}" onclick="pickMealRecipe('${key}')">
        <span class="slot-label">${slot.emoji} ${slot.label}</span>
        ${recipe
          ? `<span class="slot-content">${recipe.emoji} ${recipe.name}</span>`
          : `<span class="slot-empty">点击添加</span>`}
      </div>`;
    });
    gridHTML += '</div>';
  });
  gridHTML += '</div>';

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal-dialog" style="position:relative; max-width:900px;">
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">✕</button>
      <div class="modal-title">📅 饮食计划</div>
      ${gridHTML}
      <div class="meal-plan-actions">
        <button class="btn-sm ghost" onclick="clearMealPlan(); this.closest('.modal-overlay').remove();">🗑 清空计划</button>
        <button class="btn-sm primary" onclick="generateShoppingFromPlan(); showToast('✅ 已从饮食计划生成购物清单');">🛒 生成购物清单</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  const onEsc = (e) => { if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onEsc); } };
  document.addEventListener('keydown', onEsc);
}

function pickMealRecipe(slotKey) {
  // 合并全部菜谱供选择
  const allRecipes = [...RECIPE_DB, ...LOWCAL_RECIPES];

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.style.zIndex = '210';

  const [di, slotKeyOnly] = slotKey.split('-');
  const dayName = DAY_LABELS[parseInt(di)];
  const slotInfo = MEAL_SLOTS.find(s => s.key === slotKeyOnly);

  overlay.innerHTML = `
    <div class="modal-dialog" style="position:relative; max-width:700px;">
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">✕</button>
      <div class="modal-title">为 ${dayName} ${slotInfo.emoji} ${slotInfo.label} 选择菜谱</div>
      <div class="meal-pick-list">
        <div class="meal-pick-item" onclick="setMealSlot('${slotKey}', null); document.querySelectorAll('.modal-overlay').forEach(m=>m.remove());" style="background:#FFF5F5;">
          <span>🗑</span> 清空此餐
        </div>
        ${allRecipes.map(r => `
          <div class="meal-pick-item" onclick="setMealSlot('${slotKey}', {id:${r.id},name:'${r.name.replace(/'/g, "\\'")}',emoji:'${r.emoji}',cal:'${r.cal}'}); document.querySelectorAll('.modal-overlay').forEach(m=>m.remove());">
            <span class="pick-emoji">${r.emoji}</span>
            <span>${r.name}</span>
            <span class="pick-cal">${r.cal}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
}

function setMealSlot(key, recipe) {
  const plan = getMealPlan();
  if (recipe === null) {
    delete plan[key];
  } else {
    plan[key] = recipe;
  }
  saveMealPlan(plan);
  // 刷新计划弹窗
  const overlay = document.querySelector('.modal-overlay');
  if (overlay) overlay.remove();
  showMealPlanModal();
  showToast(recipe === null ? '已清空' : `✅ 已添加 ${recipe.name}`);
  checkAchievements();
}

function clearMealPlan() {
  localStorage.removeItem('mealPlan');
  showToast('🗑 饮食计划已清空');
}

function generateShoppingFromPlan() {
  const plan = getMealPlan();
  const recipeIds = new Set();
  Object.values(plan).forEach(r => { if (r && r.id) recipeIds.add(r.id); });

  const allRecipes = [...RECIPE_DB, ...LOWCAL_RECIPES];
  const items = [];
  recipeIds.forEach(id => {
    const recipe = allRecipes.find(r => r.id === id);
    if (recipe && recipe.ingredients) {
      recipe.ingredients.forEach(ing => {
        if (!items.includes(ing)) items.push(ing);
      });
    }
  });

  let shopList = JSON.parse(localStorage.getItem('shoppingList') || '[]');
  const existingNames = shopList.map(i => i.name);
  items.forEach(name => {
    if (!existingNames.includes(name)) {
      shopList.push({ name, category: '其他', checked: false });
    }
  });

  localStorage.setItem('shoppingList', JSON.stringify(shopList));
}

// ============ 烹饪笔记 ============
function getNotes() {
  return JSON.parse(localStorage.getItem('cookingNotes') || '[]');
}

function saveNotes(notes) {
  localStorage.setItem('cookingNotes', JSON.stringify(notes));
}

function showNotesModal() {
  const notes = getNotes();
  const allRecipes = [...RECIPE_DB, ...LOWCAL_RECIPES];

  let contentHTML = '';
  if (notes.length === 0) {
    contentHTML = `<div class="empty-state" style="padding:24px 0;">
      <span class="empty-emoji">📝</span>
      <p class="empty-text">还没有烹饪笔记</p>
      <p class="empty-sub">记录你的烹饪心得吧～</p>
    </div>`;
  } else {
    contentHTML = `<div class="notes-list">${notes.map((n, i) => {
      const recipe = n.recipeId ? allRecipes.find(r => r.id === n.recipeId) : null;
      return `
      <div class="note-card" onclick="editNote(${i})">
        <div class="note-header">
          <span class="note-title">${escapeHTML(n.title)}</span>
          <span class="note-date">${formatTimeAgo(n.timestamp)}</span>
        </div>
        <div class="note-preview">${escapeHTML(n.content)}</div>
        ${recipe ? `<span class="note-recipe-tag">📎 ${recipe.emoji} ${recipe.name}</span>` : ''}
      </div>`;
    }).join('')}</div>`;
  }

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal-dialog" style="position:relative; max-width:650px;">
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">✕</button>
      <div class="modal-title">📝 烹饪笔记</div>
      ${contentHTML}
      <div style="text-align:center;margin-top:14px;">
        <button class="btn-sm primary" onclick="addNewNote(); this.closest('.modal-overlay').remove();">✏️ 写新笔记</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  const onEsc = (e) => { if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onEsc); } };
  document.addEventListener('keydown', onEsc);
}

function addNewNote() {
  showNoteEditor(null);
}

function editNote(index) {
  showNoteEditor(index);
}

function showNoteEditor(index) {
  const notes = getNotes();
  const isEdit = index !== null;
  const note = isEdit ? notes[index] : { title: '', content: '', recipeId: null, timestamp: new Date().toISOString() };
  const allRecipes = [...RECIPE_DB, ...LOWCAL_RECIPES];

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.style.zIndex = '210';
  overlay.innerHTML = `
    <div class="modal-dialog" style="position:relative; max-width:550px;">
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">✕</button>
      <div class="modal-title">${isEdit ? '✏️ 编辑笔记' : '✏️ 新建笔记'}</div>
      <form class="note-form" onsubmit="event.preventDefault();">
        <input type="text" id="noteTitle" placeholder="笔记标题" value="${escapeHTML(note.title)}" required>
        <textarea id="noteContent" placeholder="记录你的烹饪心得…">${escapeHTML(note.content)}</textarea>
        <select id="noteRecipe" style="padding:8px 12px;border-radius:8px;border:2px solid var(--border);font-size:0.85rem;font-family:var(--font-stack);">
          <option value="">不关联菜谱</option>
          ${allRecipes.map(r => `<option value="${r.id}" ${note.recipeId === r.id ? 'selected' : ''}>${r.emoji} ${r.name}</option>`).join('')}
        </select>
        <div class="note-actions">
          ${isEdit ? `<button type="button" class="btn-sm danger" onclick="deleteNote(${index}); this.closest('.modal-overlay').remove();">🗑 删除</button>` : ''}
          <button type="button" class="btn-sm ghost" onclick="this.closest('.modal-overlay').remove();">取消</button>
          <button type="submit" class="btn-sm primary" onclick="saveNote(${isEdit ? index : -1}); this.closest('.modal-overlay').remove();">💾 保存</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
}

function saveNote(index) {
  const title = document.getElementById('noteTitle')?.value.trim();
  const content = document.getElementById('noteContent')?.value.trim();
  const recipeId = document.getElementById('noteRecipe')?.value;

  if (!title) { showToast('⚠️ 请输入标题'); return; }

  const notes = getNotes();
  const noteData = {
    title,
    content,
    recipeId: recipeId ? parseInt(recipeId) : null,
    timestamp: new Date().toISOString()
  };

  if (index >= 0) {
    noteData.timestamp = notes[index].timestamp; // 保留原时间
    notes[index] = noteData;
  } else {
    notes.unshift(noteData);
  }

  saveNotes(notes);
  showToast('✅ 笔记已保存');
  checkAchievements();

  // 关闭所有弹窗后重新打开笔记列表
  setTimeout(() => {
    document.querySelectorAll('.modal-overlay').forEach(m => m.remove());
    showNotesModal();
  }, 300);
}

function deleteNote(index) {
  const notes = getNotes();
  notes.splice(index, 1);
  saveNotes(notes);
  showToast('🗑 笔记已删除');
  setTimeout(() => {
    document.querySelectorAll('.modal-overlay').forEach(m => m.remove());
    showNotesModal();
  }, 300);
}

function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ============ 购物清单 ============
const SHOP_CATEGORIES = ['蔬菜水果', '肉禽蛋奶', '主食调味', '其他'];

function getShoppingList() {
  return JSON.parse(localStorage.getItem('shoppingList') || '[]');
}

function saveShoppingList(list) {
  localStorage.setItem('shoppingList', JSON.stringify(list));
}

function showShoppingListModal() {
  const items = getShoppingList();

  let catHTML = '';
  SHOP_CATEGORIES.forEach(cat => {
    const catItems = items.filter(i => (i.category || '其他') === cat);
    if (catItems.length === 0) return;
    catHTML += `<div class="shopping-cat">
      <h4>${cat === '蔬菜水果' ? '🥬' : cat === '肉禽蛋奶' ? '🥩' : cat === '主食调味' ? '🍚' : '📦'} ${cat}</h4>
      ${catItems.map((item, i) => {
        const globalIdx = items.indexOf(item);
        return `
        <div class="shopping-item${item.checked ? ' checked' : ''}">
          <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="toggleShopItem(${globalIdx})">
          <span class="item-name">${escapeHTML(item.name)}</span>
          <button class="item-del" onclick="deleteShopItem(${globalIdx})" title="删除">✕</button>
        </div>`;
      }).join('')}
    </div>`;
  });

  if (!catHTML) {
    catHTML = `<div class="empty-state" style="padding:24px 0;">
      <span class="empty-emoji">🛒</span>
      <p class="empty-text">购物清单是空的</p>
      <p class="empty-sub">手动添加或从饮食计划自动生成</p>
    </div>`;
  }

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal-dialog" style="position:relative; max-width:600px;">
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">✕</button>
      <div class="modal-title">🛒 购物清单</div>
      <div class="shopping-categories">${catHTML}</div>
      <div class="shopping-add-row">
        <select id="shopCat">
          ${SHOP_CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
        </select>
        <input type="text" id="shopItemName" placeholder="输入物品名称…">
        <button class="btn-sm primary" onclick="addShopItem()">+ 添加</button>
      </div>
      ${items.length > 0 ? `<div style="text-align:center;margin-top:12px;">
        <button class="btn-sm ghost" onclick="clearShopChecked();">✅ 清除已勾选</button>
        <button class="btn-sm danger" onclick="clearAllShop();">🗑 清空清单</button>
      </div>` : ''}
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  const onEsc = (e) => { if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onEsc); } };
  document.addEventListener('keydown', onEsc);
}

function addShopItem() {
  const name = document.getElementById('shopItemName')?.value.trim();
  const cat = document.getElementById('shopCat')?.value || '其他';
  if (!name) { showToast('⚠️ 请输入物品名称'); return; }

  const items = getShoppingList();
  items.push({ name, category: cat, checked: false });
  saveShoppingList(items);

  // 刷新弹窗
  const overlay = document.querySelector('.modal-overlay');
  if (overlay) overlay.remove();
  showShoppingListModal();
}

function toggleShopItem(index) {
  const items = getShoppingList();
  if (items[index]) {
    items[index].checked = !items[index].checked;
    saveShoppingList(items);
    // 刷新
    const overlay = document.querySelector('.modal-overlay');
    if (overlay) overlay.remove();
    showShoppingListModal();
  }
}

function deleteShopItem(index) {
  const items = getShoppingList();
  items.splice(index, 1);
  saveShoppingList(items);
  const overlay = document.querySelector('.modal-overlay');
  if (overlay) overlay.remove();
  showShoppingListModal();
}

function clearShopChecked() {
  let items = getShoppingList();
  items = items.filter(i => !i.checked);
  saveShoppingList(items);
  const overlay = document.querySelector('.modal-overlay');
  if (overlay) overlay.remove();
  showShoppingListModal();
  showToast('✅ 已清除勾选项');
}

function clearAllShop() {
  localStorage.removeItem('shoppingList');
  const overlay = document.querySelector('.modal-overlay');
  if (overlay) overlay.remove();
  showShoppingListModal();
  showToast('🗑 购物清单已清空');
}

// ============ 成就徽章 ============
const ACHIEVEMENTS = [
  { id: 'first_cook', name: '初次下厨', desc: '生成第一道菜谱', icon: '🍳', target: 1, stat: 'cookedCount' },
  { id: 'cook_5', name: '小试牛刀', desc: '生成5道菜谱', icon: '🔪', target: 5, stat: 'cookedCount' },
  { id: 'cook_10', name: '烹饪达人', desc: '生成10道菜谱', icon: '👨‍🍳', target: 10, stat: 'cookedCount' },
  { id: 'cook_30', name: '厨房霸主', desc: '生成30道菜谱', icon: '👑', target: 30, stat: 'cookedCount' },
  { id: 'first_fav', name: '一眼钟情', desc: '收藏第一道菜谱', icon: '❤️', target: 1, stat: 'favCount' },
  { id: 'fav_10', name: '收藏家', desc: '收藏10道菜谱', icon: '💝', target: 10, stat: 'favCount' },
  { id: 'first_note', name: '勤于记录', desc: '写下第一篇烹饪笔记', icon: '📝', target: 1, stat: 'noteCount' },
  { id: 'note_5', name: '美食作家', desc: '写下5篇烹饪笔记', icon: '📖', target: 5, stat: 'noteCount' },
  { id: 'plan_week', name: '规划师', desc: '制定一周饮食计划', icon: '📅', target: 7, stat: 'planSlots' },
  { id: 'shop_done', name: '精打细算', desc: '完成一次购物清单', icon: '🛒', target: 1, stat: 'shopChecked' },
  { id: 'lowcal_5', name: '低卡先锋', desc: '浏览5道低卡菜谱', icon: '🥗', target: 5, stat: 'lowcalViews' },
  { id: 'login', name: '注册会员', desc: '注册/登录账号', icon: '🔑', target: 1, stat: 'isLoggedIn' },
];

function getUnlockedAchievements() {
  return JSON.parse(localStorage.getItem('unlockedAchievements') || '[]');
}

function getAchievementStats() {
  const cooked = parseInt(localStorage.getItem('cookedCount') || '0');
  const favs = JSON.parse(localStorage.getItem('favorites') || '[]').length;
  const notes = JSON.parse(localStorage.getItem('cookingNotes') || '[]').length;
  const plan = JSON.parse(localStorage.getItem('mealPlan') || '{}');
  const planSlots = Object.keys(plan).length;
  const shopItems = JSON.parse(localStorage.getItem('shoppingList') || '[]');
  const shopChecked = shopItems.filter(i => i.checked).length;
  const lowcalViews = parseInt(localStorage.getItem('lowcalViews') || '0');
  const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
  const isLoggedIn = user ? 1 : 0;

  return { cookedCount: cooked, favCount: favs, noteCount: notes, planSlots, shopChecked, lowcalViews, isLoggedIn };
}

function checkAchievements() {
  const stats = getAchievementStats();
  const unlocked = getUnlockedAchievements();
  let newUnlocks = false;

  ACHIEVEMENTS.forEach(a => {
    if (!unlocked.includes(a.id)) {
      const val = stats[a.stat] || 0;
      if (val >= a.target) {
        unlocked.push(a.id);
        newUnlocks = true;
      }
    }
  });

  if (newUnlocks) {
    localStorage.setItem('unlockedAchievements', JSON.stringify(unlocked));
    showToast('🏆 新成就解锁！');
  }
}

function showAchievementsModal() {
  const stats = getAchievementStats();
  const unlocked = getUnlockedAchievements();

  const gridHTML = ACHIEVEMENTS.map(a => {
    const isUnlocked = unlocked.includes(a.id);
    const val = Math.min(stats[a.stat] || 0, a.target);
    const pct = Math.round((val / a.target) * 100);

    return `
    <div class="achievement-badge ${isUnlocked ? 'unlocked' : 'locked'}">
      ${isUnlocked ? '' : '<span class="badge-lock">🔒</span>'}
      <span class="badge-icon">${a.icon}</span>
      <div class="badge-name">${a.name}</div>
      <div class="badge-desc">${a.desc}</div>
      ${isUnlocked
        ? '<div style="font-size:0.62rem;color:var(--green-500);margin-top:3px;">✅ 已解锁</div>'
        : `<div class="badge-progress"><div class="bar" style="width:${pct}%;"></div></div>
           <div class="badge-progress-text">${val}/${a.target}</div>`}
    </div>`;
  }).join('');

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal-dialog" style="position:relative; max-width:700px;">
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">✕</button>
      <div class="modal-title">⭐ 成就徽章</div>
      <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:12px;">
        已解锁 ${unlocked.length} / ${ACHIEVEMENTS.length} 个成就
      </p>
      <div class="achievements-grid">${gridHTML}</div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  const onEsc = (e) => { if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onEsc); } };
  document.addEventListener('keydown', onEsc);
}

// 低卡浏览量追踪
function trackLowcalView() {
  let count = parseInt(localStorage.getItem('lowcalViews') || '0');
  count++;
  localStorage.setItem('lowcalViews', count.toString());
  checkAchievements();
}
