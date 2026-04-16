<template>
  <div class="bank-org-page">
    <div class="page-header">
      <div class="title-wrap">
        <i class="el-icon-office-building"></i>
        <span>银行机构树</span>
      </div>
      <el-tag type="info">固定层级：总行 / 一级分行 / 二级分行 / 支行</el-tag>
    </div>

    <div class="content-wrap">
      <el-card class="tree-card" shadow="never">
        <div slot="header" class="card-header">
          <span>机构树</span>
          <el-switch v-model="expandAll" active-text="全部展开" inactive-text="折叠" @change="handleExpandSwitch" />
        </div>

        <el-tree
          ref="orgTree"
          :data="treeData"
          node-key="id"
          :props="treeProps"
          lazy
          :load="loadSubOrgs"
          :highlight-current="true"
          :expand-on-click-node="false"
          :default-expanded-keys="defaultExpandedKeys"
          @node-click="handleNodeClick"
          class="org-tree"
        >
          <span slot-scope="{ data }" class="tree-node">
            <span class="node-name">{{ data.name }}</span>
            <el-tag size="mini" :type="levelTagType(data.level)">{{ levelText(data.level) }}</el-tag>
          </span>
        </el-tree>
      </el-card>

      <el-card class="detail-card" shadow="never">
        <div slot="header" class="card-header">
          <span>机构详情</span>
        </div>

        <div v-if="currentNode" class="detail-body">
          <el-descriptions :column="1" border size="small">
            <el-descriptions-item label="机构名称">{{ currentNode.name }}</el-descriptions-item>
            <el-descriptions-item label="机构编码">{{ currentNode.code }}</el-descriptions-item>
            <el-descriptions-item label="层级">{{ levelText(currentNode.level) }}</el-descriptions-item>
            <el-descriptions-item label="完整路径">
              <span class="path-text">{{ pathText }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="父机构">
              {{ parentNode ? parentNode.name : '无（总行）' }}
            </el-descriptions-item>
            <el-descriptions-item label="直接子机构数量">{{ childrenList.length }}</el-descriptions-item>
            <el-descriptions-item label="全部下级机构数量">{{ descendantsList.length }}</el-descriptions-item>
          </el-descriptions>

          <div class="list-section">
            <div class="section-title">直接子机构</div>
            <el-table :data="childrenList" size="mini" border>
              <el-table-column prop="name" label="机构名称" min-width="180" />
              <el-table-column prop="code" label="编码" min-width="130" />
              <el-table-column prop="level" label="层级" width="120">
                <template slot-scope="scope">{{ levelText(scope.row.level) }}</template>
              </el-table-column>
            </el-table>
          </div>
        </div>

        <el-empty v-else description="请选择左侧机构节点查看详情" />
      </el-card>
    </div>
  </div>
</template>

<script>
import {
  getSubOrgList,
  getBankOrgPath,
  getBankOrgParent,
  getBankOrgDescendants
} from '@/api/modules'

export default {
  name: 'BankOrgTree',
  data() {
    return {
      treeData: [],
      rootOrgCode: '99H999',
      treeProps: {
        label: 'name',
        children: 'children'
      },
      defaultExpandedKeys: ['99H999'],
      expandAll: true,
      currentNode: null,
      parentNode: null,
      pathList: [],
      childrenList: [],
      descendantsList: []
    }
  },
  computed: {
    pathText() {
      if (!this.pathList || this.pathList.length === 0) return '-'
      return this.pathList.map(item => item.name).join(' -> ')
    }
  },
  mounted() {
    this.loadTree()
  },
  methods: {
    async loadTree() {
      let rootName = this.rootOrgCode
      try {
        const rootRes = await getBankOrgPath(this.rootOrgCode)
        const rootPath = rootRes.data || []
        if (rootPath.length > 0) {
          rootName = rootPath[rootPath.length - 1].name || this.rootOrgCode
        }
      } catch (e) {}

      this.treeData = [{
        id: this.rootOrgCode,
        code: this.rootOrgCode,
        name: rootName,
        level: 1
      }]

      // 默认选中总行
      if (this.treeData.length > 0) {
        const root = this.treeData[0]
        this.$nextTick(() => {
          if (this.$refs.orgTree) {
            this.$refs.orgTree.setCurrentKey(root.id)
          }
        })
        this.handleNodeClick(root)
      }
    },
    async handleNodeClick(node) {
      this.currentNode = node
      const [pathRes, parentRes, childrenRes, descendantsRes] = await Promise.all([
        getBankOrgPath(node.id),
        getBankOrgParent(node.id),
        getSubOrgList(node.id),
        getBankOrgDescendants(node.id)
      ])
      this.pathList = pathRes.data || []
      this.parentNode = parentRes.data || null
      this.childrenList = childrenRes.data || []
      this.descendantsList = descendantsRes.data || []
    },
    async loadSubOrgs(node, resolve) {
      if (node.level === 0) {
        resolve(this.treeData)
        return
      }
      const res = await getSubOrgList(node.data.id)
      const list = (res.data || []).map(item => ({ ...item, leaf: false }))
      resolve(list)
    },
    handleExpandSwitch(val) {
      const tree = this.$refs.orgTree
      if (!tree || !tree.store || !tree.store.nodesMap) return
      Object.keys(tree.store.nodesMap).forEach(key => {
        tree.store.nodesMap[key].expanded = val
      })
    },
    levelText(level) {
      const map = {
        1: '总行',
        2: '一级分行',
        3: '二级分行',
        4: '支行'
      }
      return map[level] || `未知层级(${level})`
    },
    levelTagType(level) {
      if (level === 1) return 'danger'
      if (level === 2) return 'warning'
      if (level === 3) return 'success'
      return 'info'
    }
  }
}
</script>

<style scoped>
.bank-org-page {
  min-height: 100%;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #2f3a4c;
}

.content-wrap {
  display: grid;
  grid-template-columns: 360px 1fr;
  gap: 12px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.org-tree {
  max-height: 70vh;
  overflow: auto;
}

.tree-node {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.node-name {
  color: #1f2d3d;
}

.detail-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.path-text {
  color: #355fa8;
}

.list-section {
  margin-top: 2px;
}

.section-title {
  margin-bottom: 8px;
  color: #2f3a4c;
  font-weight: 500;
}
</style>
