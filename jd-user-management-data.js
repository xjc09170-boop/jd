window.JDUserManagementSeed={
  "permissionModules": [
    {
      "id": "mod_dash",
      "name": "运行监测",
      "actions": [
        {
          "id": "dash_view",
          "name": "查看总览大屏",
          "desc": "<span class=\"text-success\">无依赖（唯一独立权限）</span><br>用于查看全局数据，无操作类权限。"
        }
      ]
    },
    {
      "id": "mod_device",
      "name": "设备管理",
      "actions": [
        {
          "id": "dev_view",
          "name": "查看设备",
          "desc": "<span class=\"text-success\">基础核心权限</span><br>所有设备操作的先决前提。"
        },
        {
          "id": "dev_edit",
          "name": "编辑设备",
          "desc": "<span class=\"text-warning\">必选依赖：查看设备</span><br>无法编辑看不到的设备。"
        },
        {
          "id": "dev_ctrl",
          "name": "控制设备",
          "desc": "<span class=\"text-warning\">必选依赖：查看设备</span><br>无法控制看不到的设备。"
        }
      ]
    },
    {
      "id": "mod_map",
      "name": "地图管理",
      "actions": [
        {
          "id": "map_view",
          "name": "查看地图",
          "desc": "<span class=\"text-success\">基础核心权限</span><br>所有地图操作的先决前提。"
        },
        {
          "id": "map_edit",
          "name": "编辑地图",
          "desc": "<span class=\"text-warning\">必选依赖：查看地图</span><br>无法编辑看不到的地图。"
        }
      ]
    },
    {
      "id": "mod_task",
      "name": "任务管理",
      "actions": [
        {
          "id": "task_view",
          "name": "查看任务",
          "desc": "<span class=\"text-success\">基础核心权限</span><br>所有任务操作的先决前提。"
        },
        {
          "id": "task_edit",
          "name": "编辑并下发任务",
          "desc": "<span class=\"text-danger font-bold\">依赖：查看任务 + 设备 + 地图</span><br>下发任务必须需先选择对应设备及地图。"
        }
      ]
    },
    {
      "id": "mod_result",
      "name": "任务结果",
      "actions": [
        {
          "id": "result_view",
          "name": "查看任务结果",
          "desc": "<span class=\"text-warning\">必选业务依赖：查看任务</span><br>看不到任务的情况下，查看结果无业务意义。"
        }
      ]
    },
    {
      "id": "mod_alarm",
      "name": "识别结果管理",
      "actions": [
        {
          "id": "alarm_view",
          "name": "查看告警",
          "desc": "<span class=\"text-success\">基础核心权限</span><br>所有告警操作的先决前提。"
        },
        {
          "id": "alarm_process",
          "name": "处理告警",
          "desc": "<span class=\"text-danger font-bold\">依赖：查看告警 + 查看设备</span><br>处理告警需关联设备进行定位处理。"
        }
      ]
    },
    {
      "id": "mod_config",
      "name": "AI中心",
      "actions": [
        {
          "id": "config_view",
          "name": "查看配置",
          "desc": "<span class=\"text-success\">基础核心权限</span><br>所有配置操作的先决前提。"
        },
        {
          "id": "config_edit",
          "name": "编辑配置",
          "desc": "<span class=\"text-warning\">必选依赖：查看配置</span><br>无法编辑看不到的配置。"
        }
      ]
    },
    {
      "id": "mod_user",
      "name": "用户管理",
      "actions": [
        {
          "id": "user_view",
          "name": "查看用户",
          "desc": "<span class=\"text-success\">基础核心权限</span><br>查看企业内员工与组织架构。"
        },
        {
          "id": "user_edit",
          "name": "配置用户",
          "desc": "<span class=\"text-warning\">必选依赖：查看用户</span><br>编辑、新增、删除员工及分配角色。"
        }
      ]
    },
    {
      "id": "mod_plat",
      "name": "事件响应规则",
      "actions": [
        {
          "id": "plat_edit",
          "name": "平台配置权限",
          "desc": "<span class=\"text-success\">基础核心权限</span><br>修改企业级基础配置与参数。"
        }
      ]
    }
  ],
  "deviceGroups": [],
  "mandatoryPerms": [
    "user_view",
    "user_edit",
    "plat_edit"
  ],
  "tenants": [
    {
      "id": "t_001",
      "name": "京东机器人园区",
      "sublogin": "dongfang",
      "status": "active",
      "allowedPerms": [
        "dash_view",
        "dev_view",
        "dev_edit",
        "dev_ctrl",
        "map_view",
        "map_edit",
        "task_view",
        "task_edit",
        "result_view",
        "alarm_view",
        "alarm_process",
        "user_view",
        "user_edit",
        "plat_edit"
      ]
    },
    {
      "id": "t_002",
      "name": "鼎盛新材料科技",
      "sublogin": "dingsheng",
      "status": "active",
      "allowedPerms": [
        "dash_view",
        "dev_view",
        "result_view",
        "alarm_view",
        "user_view",
        "user_edit",
        "plat_edit"
      ]
    }
  ],
  "depts": [
    {
      "id": "d1",
      "tenantId": "t_001",
      "parentId": null,
      "name": "集团总裁办",
      "perms": [
        "dash_view",
        "map_view",
        "result_view",
        "user_view"
      ],
      "devicePerms": [
        "all"
      ]
    },
    {
      "id": "d2",
      "tenantId": "t_001",
      "parentId": "d1",
      "name": "安全生产部",
      "perms": [
        "dash_view",
        "task_view",
        "task_edit",
        "alarm_view",
        "alarm_process",
        "dev_view",
        "map_view"
      ],
      "devicePerms": [
        "all"
      ]
    },
    {
      "id": "d3",
      "tenantId": "t_001",
      "parentId": null,
      "name": "一分厂",
      "perms": [],
      "devicePerms": [
        "platform-robots"
      ]
    },
    {
      "id": "d4",
      "tenantId": "t_001",
      "parentId": "d3",
      "name": "一厂安环科",
      "perms": [
        "task_view",
        "result_view"
      ],
      "devicePerms": []
    },
    {
      "id": "d5",
      "tenantId": "t_002",
      "parentId": null,
      "name": "总经办",
      "perms": [
        "dash_view"
      ],
      "devicePerms": [
        "all"
      ]
    }
  ],
  "roles": [
    {
      "id": "r1",
      "tenantId": "t_001",
      "name": "外包检修专家",
      "isSystem": false,
      "desc": "临时查看特定设备，无权操作。",
      "perms": [
        "dev_view"
      ],
      "devicePerms": [
        "DEV-RB-2026-001",
        "DEV-DOG-2026-014"
      ]
    },
    {
      "id": "r2",
      "tenantId": "t_001",
      "name": "巡检调度员",
      "isSystem": false,
      "desc": "跨厂区的任务调度专员。",
      "perms": [
        "task_view",
        "task_edit",
        "dev_view",
        "dev_ctrl",
        "map_view"
      ],
      "devicePerms": [
        "all"
      ]
    },
    {
      "id": "r3",
      "tenantId": "t_002",
      "name": "鼎盛维护组",
      "isSystem": false,
      "desc": "日常维护",
      "perms": [],
      "devicePerms": []
    }
  ],
  "users": [
    {
      "id": "u1",
      "tenantId": "t_001",
      "username": "admin_df",
      "name": "东方超管",
      "phone": "13800138000",
      "email": "admin@df.com",
      "roleIds": [],
      "deptId": null,
      "isTenantAdmin": true,
      "status": "active",
      "erp": "admin_df",
      "source": "jd"
    },
    {
      "id": "u2",
      "tenantId": "t_001",
      "username": "wang_sec",
      "name": "王安环",
      "phone": "13912345678",
      "email": "wang@df.com",
      "roleIds": [
        "r2"
      ],
      "deptId": "d2",
      "isTenantAdmin": false,
      "status": "active",
      "erp": "wang_sec",
      "source": "jd"
    },
    {
      "id": "u3",
      "tenantId": "t_001",
      "username": "li_temp",
      "name": "李师傅(外包)",
      "phone": "13788889999",
      "email": "li@temp.com",
      "roleIds": [
        "r1"
      ],
      "deptId": "d4",
      "isTenantAdmin": false,
      "status": "active",
      "erp": "li_temp",
      "source": "jd"
    },
    {
      "id": "u4",
      "tenantId": "t_002",
      "username": "admin_ds",
      "name": "鼎盛超管",
      "phone": "13600001111",
      "email": "admin@ds.com",
      "roleIds": [],
      "deptId": null,
      "isTenantAdmin": true,
      "status": "active",
      "erp": "admin_ds",
      "source": "jd"
    }
  ]
};
