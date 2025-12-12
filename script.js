// 牛奶管理系统 JavaScript

// 初始化数据
function initData() {
    if (!localStorage.getItem('milkStock')) {
        localStorage.setItem('milkStock', JSON.stringify({
            'cheng': 0,
            'tao': 0
        }));
    }
    
    if (!localStorage.getItem('milkLogs')) {
        localStorage.setItem('milkLogs', JSON.stringify([]));
    }
    
    if (!localStorage.getItem('borrowRecords')) {
        localStorage.setItem('borrowRecords', JSON.stringify([]));
    }
}

// 获取当前库存
function getStock() {
    return JSON.parse(localStorage.getItem('milkStock'));
}

// 更新库存
function updateStock(personKey, quantity) {
    const stock = getStock();
    stock[personKey] += quantity;
    localStorage.setItem('milkStock', JSON.stringify(stock));
    updateStockDisplay();
}

// 更新库存显示
function updateStockDisplay() {
    const stock = getStock();
    document.getElementById('cheng-count').textContent = stock['cheng'];
    document.getElementById('tao-count').textContent = stock['tao'];
    
    // 更新出库和借奶表单中的库存显示
    const chengStock = stock['cheng'];
    const taoStock = stock['tao'];
    document.querySelector('#outbound [data-person="cheng"]').textContent = `徐炜城 (${chengStock}盒)`;
    document.querySelector('#outbound [data-person="tao"]').textContent = `徐炜涛 (${taoStock}盒)`;
    document.querySelector('#borrow [data-person="cheng"]').textContent = `徐炜城 (${chengStock}盒)`;
    document.querySelector('#borrow [data-person="tao"]').textContent = `徐炜涛 (${taoStock}盒)`;
}

// 添加日志
function addLog(type, content) {
    const logs = JSON.parse(localStorage.getItem('milkLogs'));
    const logEntry = {
        time: new Date().toLocaleString('zh-CN'),
        type: type,
        content: content
    };
    logs.unshift(logEntry);
    localStorage.setItem('milkLogs', JSON.stringify(logs));
    updateLogDisplay();
}

// 显示欠奶记录
function displayDebtRecords() {
    const debtContainer = document.getElementById('debt-container');
    const borrowRecords = JSON.parse(localStorage.getItem('borrowRecords')) || [];
    
    if (borrowRecords.length === 0) {
        debtContainer.innerHTML = '<div class="no-log">暂无欠奶记录</div>';
        return;
    }
    
    let debtHTML = '';
    borrowRecords.forEach((record, index) => {
        debtHTML += `
            <div class="log-entry">
                <div class="log-time">${new Date(record.time).toLocaleString('zh-CN')}</div>
                <div class="log-content">
                    <span class="log-tag borrow">欠奶</span>
                    ${record.to} 欠 ${record.from} ${record.quantity} 盒牛奶
                </div>
            </div>
        `;
    });
    
    debtContainer.innerHTML = debtHTML;
}

// 更新日志显示
function updateLogDisplay() {
    const logs = JSON.parse(localStorage.getItem('milkLogs'));
    const logContainer = document.getElementById('log-container');
    
    if (logs.length === 0) {
        logContainer.innerHTML = '<div class="no-log">暂无日志记录</div>';
        return;
    }
    
    let logHTML = '';
    logs.forEach(log => {
        let tagClass = '';
        switch(log.type) {
            case 'inbound': tagClass = 'inbound'; break;
            case 'outbound': tagClass = 'outbound'; break;
            case 'borrow': tagClass = 'borrow'; break;
            case 'return': tagClass = 'return'; break;
        }
        logHTML += `
            <div class="log-entry">
                <div class="log-time">${log.time}</div>
                <div class="log-content">
                    <span class="log-tag ${tagClass}">${log.type === 'inbound' ? '入库' : log.type === 'outbound' ? '出库' : log.type === 'borrow' ? '借奶' : '还奶'}</span>
                    ${log.content}
                </div>
            </div>
        `;
    });
    
    logContainer.innerHTML = logHTML;
}

// 加载借奶记录到选择框
function loadBorrowRecords() {
    const borrowRecords = JSON.parse(localStorage.getItem('borrowRecords'));
    const select = document.getElementById('borrow-record-select');
    
    // 清空选择框
    select.innerHTML = '<option value="">请选择一条借奶记录</option>';
    
    if (borrowRecords.length === 0) {
        return;
    }
    
    // 添加借奶记录选项
    borrowRecords.forEach((record, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `${record.to} 向 ${record.from} 借了 ${record.quantity} 盒牛奶 (${new Date(record.time).toLocaleString('zh-CN')})`;
        select.appendChild(option);
    });
}

// 借奶记录选择事件处理
function handleBorrowRecordSelect() {
    const select = document.getElementById('borrow-record-select');
    const slider = document.getElementById('return-quantity');
    const display = document.getElementById('return-quantity-display');
    
    const selectedIndex = select.value;
    if (selectedIndex === '') {
        // 重置滑块
        slider.min = 1;
        slider.max = 24;
        slider.value = 1;
        display.textContent = '1盒';
        return;
    }
    
    // 获取选中的借奶记录
    const borrowRecords = JSON.parse(localStorage.getItem('borrowRecords'));
    const record = borrowRecords[selectedIndex];
    
    // 更新滑块设置
    slider.max = record.quantity;
    slider.value = record.quantity; // 默认还全部
    display.textContent = `${record.quantity}盒`;
}

// 显示操作区域
function showSection(sectionId) {
    // 隐藏所有操作区域
    document.querySelectorAll('.operation-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // 移除所有菜单按钮的激活状态
    document.querySelectorAll('.menu-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // 显示选中的操作区域
    document.getElementById(sectionId).classList.add('active');
    
    // 激活对应的菜单按钮
    document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');
    
    // 当切换到日志页面时，重新更新日志显示
    if (sectionId === 'log') {
        updateLogDisplay();
        displayDebtRecords();
    }
}

// 选择人员
function selectPerson(button) {
    const personSelectors = button.parentElement.querySelectorAll('.person-btn');
    personSelectors.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
}

// 更新滑块显示
function updateSliderDisplay(slider) {
    const sectionId = slider.closest('.operation-section').id;
    const displayId = `${sectionId}-quantity-display`;
    const display = document.getElementById(displayId);
    display.textContent = `${slider.value}盒`;
}

// 入库操作
function handleInbound() {
    const personKey = document.querySelector('#inbound .person-btn.active').dataset.person;
    const person = personKey === 'cheng' ? '徐炜城' : '徐炜涛';
    const quantity = parseInt(document.querySelector('#inbound #inbound-quantity').value);
    const operator = document.querySelector('#inbound-operator').value;
    
    if (quantity <= 0) {
        alert('请输入有效的数量');
        return;
    }
    
    updateStock(personKey, quantity);
    addLog('inbound', `${operator} 为 ${person} 入库 ${quantity} 盒牛奶`);
    
    // 重置表单
    document.querySelector('#inbound #inbound-quantity').value = 1;
    updateSliderDisplay(document.querySelector('#inbound #inbound-quantity'));
    alert('入库成功！');
}

// 出库操作
function handleOutbound() {
    const personKey = document.querySelector('#outbound .person-btn.active').dataset.person;
    const person = personKey === 'cheng' ? '徐炜城' : '徐炜涛';
    const quantity = parseInt(document.querySelector('#outbound #outbound-quantity').value);
    const operator = document.querySelector('#outbound-operator').value;
    
    if (quantity <= 0) {
        alert('请输入有效的数量');
        return;
    }
    
    const stock = getStock();
    if (stock[personKey] < quantity) {
        alert(`${person} 的库存不足，当前库存：${stock[personKey]} 盒`);
        return;
    }
    
    updateStock(personKey, -quantity);
    addLog('outbound', `${operator} 为 ${person} 出库 ${quantity} 盒牛奶`);
    
    // 重置表单
    document.querySelector('#outbound #outbound-quantity').value = 1;
    updateSliderDisplay(document.querySelector('#outbound #outbound-quantity'));
    alert('出库成功！');
}

// 借奶操作
function handleBorrow() {
    const fromPersonKey = document.querySelector('#borrow .person-btn.active').dataset.person;
    const fromPerson = fromPersonKey === 'cheng' ? '徐炜城' : '徐炜涛';
    // 借奶时，借款人是操作人
    const operator = document.querySelector('#borrow-operator').value;
    const toPerson = operator === 'cheng' ? '徐炜城' : operator === 'tao' ? '徐炜涛' : operator;
    const quantity = parseInt(document.querySelector('#borrow #borrow-quantity').value);
    
    // 只有当操作人是徐炜城或徐炜涛时，才需要检查是否向自己借奶
    if (operator === fromPersonKey) {
        alert('不能向自己借奶');
        return;
    }
    
    if (quantity <= 0) {
        alert('请输入有效的数量');
        return;
    }
    
    const stock = getStock();
    if (stock[fromPersonKey] < quantity) {
        alert(`${fromPerson} 的库存不足，当前库存：${stock[fromPersonKey]} 盒`);
        return;
    }
    
    // 更新库存
    updateStock(fromPersonKey, -quantity);
    
    // 添加借奶记录
    const borrowRecords = JSON.parse(localStorage.getItem('borrowRecords'));
    borrowRecords.push({
        from: fromPerson,
        to: toPerson,
        quantity: quantity,
        time: new Date().toISOString(),
        operator: operator
    });
    localStorage.setItem('borrowRecords', JSON.stringify(borrowRecords));
    
    addLog('borrow', `${operator} 记录：${toPerson} 向 ${fromPerson} 借了 ${quantity} 盒牛奶`);
    
    // 更新欠奶记录显示
    displayDebtRecords();
    
    // 重置表单
    document.querySelector('#borrow #borrow-quantity').value = 1;
    updateSliderDisplay(document.querySelector('#borrow #borrow-quantity'));
    alert('借奶记录成功！');
}

// 还奶操作
function handleReturn() {
    const select = document.getElementById('borrow-record-select');
    const selectedIndex = select.value;
    const operator = document.querySelector('#return-operator').value;
    const quantity = parseInt(document.querySelector('#return #return-quantity').value);
    
    if (selectedIndex === '') {
        alert('请选择一条借奶记录');
        return;
    }
    
    // 获取选中的借奶记录
    const borrowRecords = JSON.parse(localStorage.getItem('borrowRecords'));
    const record = borrowRecords[selectedIndex];
    
    if (quantity <= 0 || quantity > record.quantity) {
        alert('请输入有效的还奶数量');
        return;
    }
    
    // 获取还给谁的键名
    const toPersonKey = record.from === '徐炜城' ? 'cheng' : 'tao';
    
    // 更新库存
    updateStock(toPersonKey, quantity);
    
    // 更新借奶记录
    if (quantity === record.quantity) {
        // 全部还完，删除记录
        borrowRecords.splice(selectedIndex, 1);
    } else {
        // 部分还完，更新记录
        record.quantity -= quantity;
    }
    localStorage.setItem('borrowRecords', JSON.stringify(borrowRecords));
    
    addLog('return', `${operator} 记录：${record.to} 向 ${record.from} 还了 ${quantity} 盒牛奶`);
    
    // 更新欠奶记录显示
    displayDebtRecords();
    
    // 重置表单
    loadBorrowRecords(); // 重新加载借奶记录
    document.querySelector('#return #return-quantity').value = 1;
    updateSliderDisplay(document.querySelector('#return #return-quantity'));
    alert('还奶记录成功！');
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 初始化数据
    initData();
    
    // 更新显示
    updateStockDisplay();
    updateLogDisplay();
    displayDebtRecords(); // 显示欠奶记录
    loadBorrowRecords(); // 加载借奶记录
    
    // 初始化滑块显示
    document.querySelectorAll('.slider').forEach(slider => {
        updateSliderDisplay(slider);
    });
    
    // 底部导航按钮事件监听
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const sectionId = this.dataset.section;
            showSection(sectionId);
            
            // 如果切换到还奶页面，重新加载借奶记录
            if (sectionId === 'return') {
                loadBorrowRecords();
            }
        });
    });
    
    // 人员选择按钮事件监听
    document.querySelectorAll('.person-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            selectPerson(this);
        });
    });
    
    // 滑块事件监听
    document.querySelectorAll('.slider').forEach(slider => {
        slider.addEventListener('input', function() {
            updateSliderDisplay(this);
        });
    });
    
    // 借奶记录选择事件监听
    document.getElementById('borrow-record-select').addEventListener('change', handleBorrowRecordSelect);
    
    // 表单提交事件监听
    document.querySelector('#inbound #inbound-submit').addEventListener('click', handleInbound);
    document.querySelector('#outbound #outbound-submit').addEventListener('click', handleOutbound);
    document.querySelector('#borrow #borrow-submit').addEventListener('click', handleBorrow);
    document.querySelector('#return #return-submit').addEventListener('click', handleReturn);
    
    // 默认显示入库页面
    document.querySelector('.nav-btn[data-section="inbound"]').click();
})