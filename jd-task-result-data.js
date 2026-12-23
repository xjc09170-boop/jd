window.JDTaskResultSeed=[
  {
    "key": "fixed:TASK-001:R01",
    "type": "fixed",
    "recordId": "TASK-001/R01",
    "sourceId": "R01",
    "name": "仓库月台安全巡检",
    "templateId": "TASK-001",
    "map": "马驹桥园区·仓库月台地图",
    "device": "智元 D1 MAX 巡检狗 01",
    "start": "2026-12-15 10:00:00",
    "end": "2026-12-15 10:25:12",
    "status": "已完成",
    "reason": "",
    "duration": "25分12秒",
    "totalPoints": 5,
    "successPoints": 5,
    "points": [
      {
        "pointName": "充电房",
        "time": "10:00:00",
        "status": "success",
        "arrivalStatus": "已到达",
        "coord": {
          "x": 10,
          "y": 80
        },
        "pointType": "route",
        "atPoint": [
          {
            "text": "任务下发，机器狗脱离充电桩并完成自检",
            "result": "success",
            "resultStatus": "success"
          },
          {
            "text": "开启云台全景录像",
            "type": "info",
            "result": "success",
            "resultStatus": "success"
          }
        ],
        "transit": [
          {
            "text": "沿设定规划路线行进",
            "result": "success",
            "resultStatus": "success"
          },
          {
            "text": "路段全景录像监控并保存",
            "type": "info",
            "result": "success",
            "resultStatus": "success",
            "media": {
              "type": "video",
              "url": "https://www.w3schools.com/html/mov_bbb.mp4",
              "title": "充电房-A栋大门 巡视录像"
            }
          }
        ]
      },
      {
        "pointName": "A栋大门",
        "time": "10:05:10",
        "status": "success",
        "arrivalStatus": "已到达",
        "coord": {
          "x": 25,
          "y": 50
        },
        "pointType": "calibrated",
        "panAngle": "水平 90°, 俯仰 -10°",
        "atPoint": [
          {
            "text": "到达巡检点，控制云台对准大门",
            "type": "info",
            "result": "success",
            "resultStatus": "success"
          },
          {
            "text": "调用相机拍照并上传",
            "type": "success",
            "result": "success",
            "resultStatus": "success",
            "media": {
              "type": "image",
              "url": "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca",
              "title": "A栋大门 现场抓拍图片"
            }
          },
          {
            "text": "视觉识别：大门状态正常",
            "result": "success",
            "resultStatus": "success"
          }
        ],
        "transit": [
          {
            "text": "继续行进，前往仓库装卸月台",
            "result": "success",
            "resultStatus": "success"
          }
        ]
      },
      {
        "pointName": "仓库装卸月台",
        "time": "10:12:33",
        "status": "warning",
        "arrivalStatus": "已到达",
        "coord": {
          "x": 40,
          "y": 45
        },
        "pointType": "calibrated",
        "panAngle": "水平 45°, 俯仰 -20°",
        "atPoint": [
          {
            "text": "到达巡检点，调用相机拍照",
            "type": "info",
            "result": "success",
            "resultStatus": "success"
          },
          {
            "text": "边缘计算中心触发告警：检测到抽烟行为",
            "type": "warning",
            "result": "success",
            "resultStatus": "success"
          },
          {
            "text": "联动外设：开启三合一爆闪",
            "type": "warning",
            "result": "success",
            "resultStatus": "success"
          },
          {
            "text": "联动外设：执行三合一喊话：\"月台区域禁止吸烟，请立即熄灭！\"",
            "type": "danger",
            "result": "success",
            "resultStatus": "success"
          },
          {
            "text": "上传告警证据至平台",
            "type": "info",
            "result": "success",
            "resultStatus": "failed",
            "failReason": "边缘节点网络抖动, 上传超时 (重试2次后放弃), 证据已本地缓存待网络恢复后补传"
          }
        ],
        "transit": [
          {
            "text": "解除爆闪状态",
            "result": "success",
            "resultStatus": "success"
          },
          {
            "text": "按既定轨迹前往下一巡检点",
            "result": "success",
            "resultStatus": "success"
          },
          {
            "text": "路段全景录像监控",
            "type": "info",
            "result": "success",
            "resultStatus": "success",
            "media": {
              "type": "video",
              "url": "https://www.w3schools.com/html/mov_bbb.mp4",
              "title": "仓库装卸月台-消防通道 巡视路线录像"
            }
          }
        ]
      },
      {
        "pointName": "消防通道",
        "time": "10:18:45",
        "status": "warning",
        "arrivalStatus": "已到达",
        "coord": {
          "x": 70,
          "y": 30
        },
        "pointType": "calibrated",
        "panAngle": "水平 180°, 俯仰 0°",
        "atPoint": [
          {
            "text": "到达巡检点，调用相机拍照",
            "type": "info",
            "result": "success",
            "resultStatus": "success",
            "media": {
              "type": "image",
              "url": "https://images.unsplash.com/photo-1610065094982-fdbb3e5cb420",
              "title": "消防通道 异常抓拍图片"
            }
          },
          {
            "text": "视觉识别：检测到路面散落垃圾",
            "type": "warning",
            "result": "success",
            "resultStatus": "success"
          },
          {
            "text": "联动外设：执行三合一喊话：\"消防通道发现散落垃圾，请及时清理！\"",
            "type": "warning",
            "result": "success",
            "resultStatus": "success"
          }
        ],
        "transit": [
          {
            "text": "离开A栋，准备结束任务",
            "result": "success",
            "resultStatus": "success"
          }
        ]
      },
      {
        "pointName": "B栋出口",
        "time": "10:22:10",
        "status": "success",
        "arrivalStatus": "已到达",
        "coord": {
          "x": 85,
          "y": 30
        },
        "pointType": "route",
        "atPoint": [
          {
            "text": "关闭全景录像",
            "type": "info",
            "result": "success",
            "resultStatus": "success"
          },
          {
            "text": "机器狗回舱，自动开始充电",
            "type": "success",
            "result": "success",
            "resultStatus": "success"
          }
        ],
        "transit": []
      }
    ],
    "alerts": [
      {
        "id": "A01",
        "img": "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&q=80&w=600&h=400",
        "originalImg": "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&q=100&w=1200&h=800",
        "algorithm": "smoking",
        "subType": "smoking_detected",
        "type": "抽烟识别",
        "location": "仓库装卸月台",
        "mapName": "马驹桥园区·仓库月台地图",
        "semantics": [
          "1号仓库",
          "装卸月台"
        ],
        "grid": {
          "x": 40,
          "y": 45
        },
        "level": "警告",
        "time": "2026-12-15 10:12:33",
        "device": "智元 D1 MAX 巡检狗 01"
      },
      {
        "id": "A02",
        "source": "transit",
        "img": "https://images.unsplash.com/photo-1610065094982-fdbb3e5cb420?auto=format&fit=crop&q=80&w=600&h=400",
        "originalImg": "https://images.unsplash.com/photo-1610065094982-fdbb3e5cb420?auto=format&fit=crop&q=100&w=1200&h=800",
        "algorithm": "roadWaste",
        "subType": "road_waste_detected",
        "type": "路面垃圾识别",
        "location": "1号仓库东侧消防通道",
        "mapName": "马驹桥园区·园区总图",
        "semantics": [
          "1号区域",
          "消防通道"
        ],
        "grid": {
          "x": 70,
          "y": 30
        },
        "level": "提示",
        "time": "2026-12-15 10:18:45",
        "device": "智元 D1 MAX 巡检狗 01"
      }
    ],
    "recognitions": [
      {
        "id": "N01",
        "img": "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=600&h=400",
        "algorithm": "intrusion",
        "subType": "no_intrusion",
        "type": "未检测到边界入侵",
        "level": "正常",
        "time": "2026-12-15 10:05:12",
        "device": "智元 D1 MAX 巡检狗 01"
      },
      {
        "id": "N02",
        "img": "https://images.unsplash.com/photo-1551033406-611cf9a28f67?auto=format&fit=crop&q=80&w=600&h=400",
        "algorithm": "overflow",
        "subType": "no_overflow",
        "type": "垃圾桶状态正常",
        "level": "正常",
        "time": "2026-12-15 10:06:48",
        "device": "智元 D1 MAX 巡检狗 01"
      },
      {
        "id": "N03",
        "img": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=600&h=400",
        "algorithm": "roadWater",
        "subType": "no_water",
        "type": "路面无积水",
        "level": "正常",
        "time": "2026-12-15 10:08:30",
        "device": "智元 D1 MAX 巡检狗 01"
      },
      {
        "id": "N04",
        "img": "https://images.unsplash.com/photo-1564865878688-9a244444042a?auto=format&fit=crop&q=80&w=600&h=400",
        "algorithm": "illegalParking",
        "subType": "no_parking",
        "type": "未检测到违停车辆",
        "level": "正常",
        "time": "2026-12-15 10:10:25",
        "device": "智元 D1 MAX 巡检狗 01"
      },
      {
        "id": "N05",
        "img": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=600&h=400",
        "algorithm": "thermal",
        "subType": "temp_normal",
        "type": "温度正常",
        "reading": {
          "value": 52.3,
          "unit": "°C",
          "thresholdMin": 0,
          "thresholdMax": 70,
          "history": [
            50.2,
            51,
            51.5,
            51.8,
            52,
            52.2,
            52.3
          ]
        },
        "level": "正常",
        "time": "2026-12-15 10:14:08",
        "device": "智元 D1 MAX 巡检狗 01"
      },
      {
        "id": "N06",
        "algorithm": "fire",
        "subType": "no_fire",
        "type": "未识别到烟火",
        "level": "正常",
        "time": "2026-12-15 10:17:42",
        "device": "智元 D1 MAX 巡检狗 01",
        "img": "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=600&h=400",
        "originalImg": ""
      }
    ],
    "fullVideo": "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    "key": "fixed:TASK-001:R02",
    "type": "fixed",
    "recordId": "TASK-001/R02",
    "sourceId": "R02",
    "name": "仓库月台安全巡检",
    "templateId": "TASK-001",
    "map": "马驹桥园区·仓库月台地图",
    "device": "智元 D1 MAX 巡检狗 01",
    "start": "2026-12-14 10:00:00",
    "end": "2026-12-14 10:24:50",
    "status": "已完成",
    "reason": "",
    "duration": "24分50秒",
    "totalPoints": 5,
    "successPoints": 5,
    "points": [
      {
        "pointName": "充电房",
        "time": "10:00:00",
        "status": "success",
        "coord": {
          "x": 10,
          "y": 80
        },
        "atPoint": [
          {
            "text": "任务正常启动...",
            "result": "success"
          }
        ],
        "transit": []
      },
      {
        "pointName": "B栋出口",
        "time": "10:24:50",
        "status": "success",
        "coord": {
          "x": 85,
          "y": 30
        },
        "atPoint": [
          {
            "text": "任务正常完成",
            "result": "success"
          }
        ],
        "transit": []
      }
    ],
    "alerts": [],
    "recognitions": [
      {
        "id": "N101",
        "img": "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=600&h=400",
        "algorithm": "intrusion",
        "subType": "no_intrusion",
        "type": "未检测到边界入侵",
        "level": "正常",
        "time": "2026-12-14 10:02:15",
        "device": "智元 D1 MAX 巡检狗 01"
      },
      {
        "id": "N102",
        "img": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=600&h=400",
        "algorithm": "roadWater",
        "subType": "no_water",
        "type": "路面无积水",
        "level": "正常",
        "time": "2026-12-14 10:11:30",
        "device": "智元 D1 MAX 巡检狗 01"
      },
      {
        "id": "N103",
        "img": "https://images.unsplash.com/photo-1564865878688-9a244444042a?auto=format&fit=crop&q=80&w=600&h=400",
        "algorithm": "thermal",
        "subType": "temp_normal",
        "type": "温度正常",
        "reading": {
          "value": 51.4,
          "unit": "°C",
          "thresholdMin": 0,
          "thresholdMax": 70,
          "history": [
            50.1,
            50.6,
            50.8,
            51.0,
            51.2,
            51.3,
            51.4
          ]
        },
        "level": "正常",
        "time": "2026-12-14 10:18:42",
        "device": "智元 D1 MAX 巡检狗 01"
      }
    ],
    "fullVideo": "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    "key": "fixed:TASK-001:R03",
    "type": "fixed",
    "recordId": "TASK-001/R03",
    "sourceId": "R03",
    "name": "仓库月台安全巡检",
    "templateId": "TASK-001",
    "map": "马驹桥园区·仓库月台地图",
    "device": "智元 D1 MAX 巡检狗 01",
    "start": "2026-12-13 10:00:00",
    "end": "2026-12-13 10:25:30",
    "status": "已取消",
    "reason": "",
    "duration": "25分30秒",
    "totalPoints": 5,
    "successPoints": 0,
    "points": [],
    "alerts": [],
    "recognitions": [],
    "fullVideo": "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    "key": "fixed:TASK-001:R05",
    "type": "fixed",
    "recordId": "TASK-001/R05",
    "sourceId": "R05",
    "name": "仓库月台安全巡检",
    "templateId": "TASK-001",
    "map": "马驹桥园区·仓库月台地图",
    "device": "智元 D1 MAX 巡检狗 01",
    "start": "2026-12-12 11:00:00",
    "end": "-",
    "status": "暂停中",
    "reason": "",
    "duration": "15分20秒",
    "totalPoints": 5,
    "successPoints": 2,
    "points": [],
    "alerts": [],
    "recognitions": [],
    "fullVideo": "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    "key": "fixed:TASK-001:R04",
    "type": "fixed",
    "recordId": "TASK-001/R04",
    "sourceId": "R04",
    "name": "仓库月台安全巡检",
    "templateId": "TASK-001",
    "map": "马驹桥园区·仓库月台地图",
    "device": "智元 D1 MAX 巡检狗 01",
    "start": "2026-12-12 10:00:00",
    "end": "2026-12-12 10:12:45",
    "status": "执行失败",
    "reason": "机器狗底盘电机温度过高，触发硬件保护机制迫停，任务被系统强制中止。",
    "duration": "12分45秒",
    "totalPoints": 5,
    "successPoints": 2,
    "points": [],
    "alerts": [],
    "recognitions": [],
    "fullVideo": "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    "key": "fixed:TASK-005:R301",
    "type": "fixed",
    "recordId": "TASK-005/R301",
    "sourceId": "R301",
    "name": "北门与周界日常巡逻",
    "templateId": "TASK-005",
    "map": "马驹桥园区·园区总图",
    "device": "万为巡逻车 01",
    "start": "2026-12-17 14:20:00",
    "end": "运行中...",
    "status": "进行中",
    "reason": "",
    "duration": "15分30秒 (持续)",
    "totalPoints": 3,
    "successPoints": 2,
    "points": [
      {
        "id": "ww-1",
        "pointName": "园区正门岗",
        "coord": {
          "x": 18,
          "y": 30
        },
        "status": "success",
        "atPoint": [],
        "transit": []
      },
      {
        "id": "ww-2",
        "pointName": "西侧消防通道",
        "coord": {
          "x": 23,
          "y": 72
        },
        "status": "success",
        "atPoint": [],
        "transit": []
      },
      {
        "id": "ww-3",
        "pointName": "3号库装卸月台",
        "coord": {
          "x": 35,
          "y": 44
        },
        "status": "pending",
        "atPoint": [],
        "transit": []
      }
    ],
    "alerts": [
      {
        "id": "A03",
        "algorithm": "fire",
        "type": "烟火识别",
        "img": "https://images.unsplash.com/photo-1496247749665-49cf5b1022e9?auto=format&fit=crop&q=80&w=600&h=400",
        "pointId": "ww-2",
        "location": "西侧消防通道",
        "time": "2026-12-17 14:35:22",
        "grid": {
          "x": 23,
          "y": 72
        },
        "device": "万为巡逻车 01"
      },
      {
        "id": "WW-ROUTE-01",
        "algorithm": "roadWaste",
        "type": "路面垃圾识别",
        "source": "transit",
        "location": "正门岗至消防通道",
        "time": "2026-12-17 14:32:10",
        "grid": {
          "x": 21,
          "y": 51
        },
        "img": "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&q=80&w=600&h=400",
        "device": "万为巡逻车 01"
      }
    ],
    "recognitions": [
      {
        "id": "N201",
        "algorithm": "smoking",
        "type": "抽烟识别",
        "img": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=600&h=400",
        "pointId": "ww-1",
        "location": "园区正门岗",
        "time": "2026-12-17 14:25:30",
        "device": "万为巡逻车 01"
      }
    ],
    "fullVideo": "https://www.w3schools.com/html/mov_bbb.mp4",
    "deviceKey": "patrol",
    "deviceCode": "DEV-CAR-2026-006",
    "vendorTemplateId": "WW-TPL-001",
    "vendorTemplate": {
      "id": "WW-TPL-001",
      "name": "园区周界巡逻"
    }
  },
  {
    "key": "temp:TR001",
    "type": "temp",
    "recordId": "TR001",
    "sourceId": "TR001",
    "name": "1号仓库月台消防区 · 烟火告警",
    "templateId": "烟火告警自动处理",
    "map": "马驹桥园区·园区总图",
    "device": "智元 D1 MAX 巡检狗 01",
    "start": "2026-12-16 15:42:18",
    "end": "2026-12-16 15:50:18",
    "status": "已完成",
    "reason": "",
    "location": "1号仓库月台消防区",
    "triggerRef": "CAM-20261216-0003",
    "points": [],
    "steps": [
      {
        "name": "爆闪",
        "status": "成功",
        "params": "持续时长：20秒"
      },
      {
        "name": "红蓝灯警示",
        "status": "失败",
        "failureReason": "警示灯未响应",
        "params": "持续时长：60秒"
      },
      {
        "name": "喊话",
        "status": "成功",
        "params": "内容：请远离烟火区域，保持消防通道畅通；循环次数：2次"
      }
    ],
    "alerts": [],
    "recognitions": [],
    "fullVideo": "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    "key": "temp:TR002",
    "type": "temp",
    "recordId": "TR002",
    "sourceId": "TR002",
    "name": "北门缓冲区 · 人员入侵",
    "templateId": "人员入侵自动处理",
    "map": "马驹桥园区·园区总图",
    "device": "万为巡逻车 01",
    "start": "2026-10-09 03:12:54",
    "end": "2026-10-09 03:20:54",
    "status": "已完成",
    "reason": "",
    "location": "北门缓冲区",
    "triggerRef": "CAM-20261216-0001",
    "points": [],
    "steps": [
      {
        "name": "警示灯",
        "params": "持续时长：30秒"
      },
      {
        "name": "喊话",
        "params": "内容：请离开北门缓冲区；循环次数：2次"
      }
    ],
    "alerts": [],
    "recognitions": [],
    "fullVideo": "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    "key": "temp:TR003",
    "type": "temp",
    "recordId": "TR003",
    "sourceId": "TR003",
    "name": "东侧消防通道 · 消防通道占用",
    "templateId": "消防通道占用自动处理",
    "map": "马驹桥园区·园区总图",
    "device": "九识无人车 01",
    "start": "2026-10-09 10:15:00",
    "end": "2026-10-09 10:18:00",
    "status": "执行失败",
    "reason": "",
    "location": "东侧消防通道",
    "triggerRef": "CAM-20261215-0001",
    "points": [],
    "steps": [
      {
        "name": "停留",
        "params": "停留时长：30秒"
      },
      {
        "name": "警示灯",
        "params": "持续时长：20秒"
      }
    ],
    "alerts": [],
    "recognitions": [],
    "fullVideo": "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    "key": "temp:TR004",
    "type": "temp",
    "recordId": "TR004",
    "sourceId": "TR004",
    "name": "2号仓库装卸月台 · 垃圾堆积",
    "templateId": "垃圾堆积自动处理",
    "map": "马驹桥园区·园区总图",
    "device": "有鹿清洁车 01",
    "start": "2026-10-09 14:32:08",
    "end": "2026-10-09 14:51:24",
    "status": "已完成",
    "reason": "",
    "location": "2号仓库装卸月台",
    "triggerRef": "ROB-20261216-0003",
    "points": [],
    "steps": [
      {
        "name": "清扫",
        "params": "清扫区域：2号仓库装卸月台"
      }
    ],
    "alerts": [],
    "recognitions": [],
    "fullVideo": "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    "key": "temp:TR005",
    "type": "temp",
    "recordId": "TR005",
    "sourceId": "TR005",
    "name": "1号仓库月台消防区 · 烟火告警",
    "templateId": "烟火告警自动处理",
    "map": "马驹桥园区·园区总图",
    "device": "智元 D1 MAX 巡检狗 01",
    "start": "2026-10-13 10:20:00",
    "end": "—",
    "status": "进行中",
    "reason": "",
    "location": "1号仓库月台消防区",
    "triggerRef": "ROB-20261221-0001",
    "points": [],
    "steps": [
      {
        "name": "爆闪",
        "params": "持续时长：20秒"
      },
      {
        "name": "红蓝灯警示",
        "params": "持续时长：60秒"
      },
      {
        "name": "喊话",
        "params": "内容：请远离烟火区域，保持消防通道畅通；循环次数：2次"
      }
    ],
    "alerts": [],
    "recognitions": [],
    "fullVideo": "https://www.w3schools.com/html/mov_bbb.mp4"
  },
  {
    "key": "temp:TR006",
    "type": "temp",
    "recordId": "TR006",
    "sourceId": "TR006",
    "name": "北门缓冲区 · 人员入侵",
    "templateId": "人员入侵自动处理",
    "map": "马驹桥园区·园区总图",
    "device": "万为巡逻车 01",
    "start": "2026-10-13 09:50:00",
    "end": "—",
    "status": "暂停中",
    "reason": "",
    "location": "北门缓冲区",
    "triggerRef": "CAM-20261216-0002",
    "points": [],
    "steps": [
      {
        "name": "警示灯",
        "params": "持续时长：30秒"
      },
      {
        "name": "喊话",
        "params": "内容：请离开北门缓冲区；循环次数：2次"
      }
    ],
    "alerts": [],
    "recognitions": [],
    "fullVideo": "https://www.w3schools.com/html/mov_bbb.mp4"
  }
];

window.JDTaskResultSeed.push(...[{"key": "fixed:clean-demo:001", "type": "fixed", "sourceId": "CLEAN-01", "name": "园区道路日常清扫", "templateId": "TASK-CLEAN-DEMO", "map": "马驹桥园区·园区总图", "device": "有鹿清洁车 01", "start": "2026-12-16 14:00:00", "end": "2026-12-16 14:28:00", "duration": "28分钟", "status": "已完成", "reason": "", "workKind": "cleaning", "totalPoints": 3, "successPoints": 3, "cleanAreas": [{"name": "月台作业区", "boundary": [{"x": 22, "y": 31}, {"x": 37, "y": 31}, {"x": 37, "y": 46}, {"x": 22, "y": 46}]}, {"name": "园区主干道", "boundary": [{"x": 30, "y": 47}, {"x": 71, "y": 47}, {"x": 71, "y": 59}, {"x": 30, "y": 59}]}, {"name": "北门广场", "boundary": [{"x": 62, "y": 20}, {"x": 80, "y": 20}, {"x": 80, "y": 36}, {"x": 62, "y": 36}]}], "points": [], "alerts": [], "recognitions": [], "coveragePercent": 92, "trajectory": [{"x": 25, "y": 35}, {"x": 33, "y": 35}, {"x": 33, "y": 55}, {"x": 55, "y": 55}, {"x": 67, "y": 51}, {"x": 67, "y": 25}, {"x": 75, "y": 25}]}, {"key": "fixed:failure-demo:0", "type": "fixed", "sourceId": "FAIL-0", "name": "消防通道巡逻", "map": "马驹桥园区·园区总图", "device": "万为巡逻车 01", "start": "2026-10-16 10:00:00", "end": "2026-10-16 10:00:00", "status": "执行失败", "reason": "设备执行异常", "duration": "0秒", "totalPoints": 4, "successPoints": 0, "points": [], "alerts": [], "recognitions": []}, {"key": "fixed:failure-demo:1", "type": "fixed", "sourceId": "FAIL-1", "name": "仓库月台安全巡检", "map": "马驹桥园区·园区总图", "device": "智元 D1 MAX 巡检狗 01", "start": "2026-10-16 10:01:00", "end": "2026-10-16 10:01:00", "status": "执行失败", "reason": "设备离线", "duration": "0秒", "totalPoints": 4, "successPoints": 0, "points": [], "alerts": [], "recognitions": []}, {"key": "fixed:failure-demo:2", "type": "fixed", "sourceId": "FAIL-2", "name": "北门定时巡逻", "map": "马驹桥园区·园区总图", "device": "万为巡逻车 01", "start": "2026-10-16 10:02:00", "end": "2026-10-16 10:02:00", "status": "执行失败", "reason": "定时服务漏触发", "duration": "0秒", "totalPoints": 4, "successPoints": 0, "points": [], "alerts": [], "recognitions": []}]);
window.JDTaskResultSeed.filter(r=>r.type==='temp').forEach(r=>{
 r.eventLocation=r.eventLocation||r.location||'1号月台事件点';r.navigationStatus=r.status==='已完成'?'已到达事件位置':'自动导航至事件位置';
 r.totalPoints=1;r.successPoints=r.status==='已完成'?1:0;
 if(!(r.points||[]).length)r.points=[{pointName:r.eventLocation,coord:{x:55,y:45},status:r.successPoints?'success':'pending',atPoint:[],transit:[]}];
});
window.JDTaskResultSeed.push(...JDTaskRules.runtime());

window.JDTaskResultSeed.push({"key": "temp:action-failure-demo", "type": "temp", "sourceId": "ACTION-CONTINUE-01", "name": "月台烟火告警处置", "device": "万为巡逻车 01", "map": "马驹桥园区·园区总图", "start": "2026-12-15 10:10:00", "end": "2026-12-15 10:12:00", "status": "已完成", "reason": "警示灯动作失败，后续喊话已继续完成", "eventLocation": "1号月台事件点", "navigationStatus": "已到达", "totalPoints": 1, "successPoints": 1, "duration": "2分钟", "points": [{"pointName": "1号月台事件点", "coord": {"x": 55, "y": 45}, "atPoint": [], "transit": []}], "steps": [{"name": "警示灯", "params": "持续时长：20秒", "status": "失败", "failureReason": "设备警示灯返回执行失败"}, {"name": "喊话", "params": "内容：请远离危险区域；循环次数：2", "status": "已完成"}], "alerts": [], "recognitions": []});

window.JDTaskResultSeed.filter(r=>r.type==='temp').forEach(r=>{r.mapVersion=r.mapVersion||(r.map?.includes('月台')?'v3':'v12');r.queuedAt=r.queuedAt||r.start;r.createdAt=r.createdAt||r.queuedAt});

// One visible waiting example, independent of the optional A/B demonstration page.
window.JDTaskResultSeed.push({key:'temp:waiting-example-20261019',type:'temp',sourceId:'WAIT-EXAMPLE-01',name:'北门人员入侵处置（设备占用示例）',templateId:'TEMP-WAIT-EXAMPLE',map:'马驹桥园区·园区总图',mapVersion:'v12',device:'万为巡逻车 01',createdAt:'2026-12-14 14:10:00',queuedAt:'2026-12-14 14:10:00',start:'—',end:'—',duration:'—',status:'执行失败',reason:'设备正在执行高优先级任务，本次任务未执行',eventLocation:'北门缓冲区',navigationStatus:'未出发',totalPoints:1,successPoints:0,points:[{pointName:'北门缓冲区',coord:{x:25,y:18},status:'pending',atPoint:[],transit:[]}],steps:[{name:'警示灯',params:{seconds:20},status:'未执行'},{name:'喊话',params:{content:'请离开北门缓冲区',loops:2},status:'未执行'}],alerts:[],recognitions:[],fullVideo:null});
window.JDTaskResultSeed.forEach(r=>{
 r.queuedAt=r.queuedAt||r.createdAt||r.start;r.createdAt=r.createdAt||r.queuedAt;
 r.mapVersion=r.mapVersion||r.templateSnapshot?.mapVersion||(r.map?.includes('月台')?'v3':r.map?.includes('1号仓库')?'v4':r.map?.includes('配电')?'v2':'v12');
 if(r.status==='执行失败'&&!r.reason)r.reason='设备执行异常，无法继续任务';
});

// Evidence fixtures explicitly carry their captured map version as well.
window.JDTaskResultSeed.forEach(r=>{
 const versions={'马驹桥园区·园区总图':'v12','马驹桥园区·仓库月台地图':'v3','马驹桥园区·1号仓库地图':'v4'};
 const versionFor=raw=>raw.mapVersion||((!raw.mapName||raw.mapName===r.map)?r.mapVersion:versions[raw.mapName]);
 [...(r.alerts||[]),...(r.recognitions||[])].forEach(raw=>{if(!raw.mapVersion)raw.mapVersion=versionFor(raw)});
 (r.points||[]).forEach(p=>['atPoint','transit'].forEach(phase=>(p[phase]||[]).forEach(a=>{if(a.media&&!a.media.mapVersion)a.media.mapVersion=versionFor(a.media)})));
});

// Complete the prototype's point-level AI evidence fixtures with explicit identities.
// This mapping belongs to these samples only; live records must carry point/action IDs.
(function(){
 const associations={
  'fixed:TASK-001:R01':{N01:1,N02:1,N03:1,N04:2,N05:2,N06:3,A01:2},
  'fixed:TASK-001:R02':{N101:1,N102:2,N103:3}
 };
 const repeat=window.JDTaskResultSeed.find(r=>r.key==='fixed:TASK-001:R02');
 if(repeat){repeat.points.splice(1,0,
  {pointName:'A栋大门',time:'10:02:15',coord:{x:26,y:60},status:'success',atPoint:[],transit:[]},
  {pointName:'仓库卷帘门',time:'10:11:30',coord:{x:48,y:45},status:'success',atPoint:[],transit:[]},
  {pointName:'仪表检查位',time:'10:18:42',coord:{x:67,y:35},status:'success',atPoint:[],transit:[]});repeat.totalPoints=repeat.points.length;repeat.successPoints=repeat.points.length;}
 Object.entries(associations).forEach(([key,mapping])=>{const r=window.JDTaskResultSeed.find(r=>r.key===key);if(!r)return;
  r.points.forEach((p,i)=>{p.id=p.id||key+':point:'+i});
  [...(r.recognitions||[]),...(r.alerts||[])].forEach(n=>{const p=r.points[mapping[n.id]];if(!p)return;const actionId=p.id+':ai:'+n.algorithm;if(!p.configuredActions){p.configuredActions=(p.atPoint||[]).map((a,i)=>({id:p.id+':original:'+i,name:a.text,type:a.media?.type==='image'?'photo':a.type||'step',params:{}}));p.actionResults=(p.atPoint||[]).map((a,i)=>({...a,actionId:p.id+':original:'+i}));}
   if(!p.configuredActions.some(a=>a.id===actionId))p.configuredActions.push({id:actionId,type:'ai',params:{algorithms:[n.algorithm]}});
   p.type='action';n.pointId=p.id;n.pointName=p.pointName;n.location=p.pointName;n.grid={...p.coord};n.actionId=actionId;
   p.actionResults=p.actionResults||[];if(!p.actionResults.some(a=>a.actionId===actionId))p.actionResults.push({actionId,type:'ai',resultStatus:'success',time:n.time});
  });
 });
})();

// Explicit source values for the prototype's historical sample records.
window.JDTaskResultSeed.forEach(record=>{if(!record.origin)record.origin=['fixed:TASK-001:R01','fixed:TASK-001:R03','fixed:TASK-005:R301','temp:TR001','temp:TR003','temp:TR005'].includes(record.key)?'mingyuan':'anghong'});

// Prototype execution snapshots retain the photo remarks configured for each action.
(()=>{const record=window.JDTaskResultSeed.find(r=>r.key==='fixed:TASK-001:R01');if(!record)return;const notes=['记录门岗通行及周边环境，确保出入口完整入镜。','记录月台作业现场与通道占用情况。'];let photoIndex=0;for(const point of record.points||[]){for(const action of point.atPoint||[]){if(action.media?.type!=='image')continue;const remark=notes[photoIndex++%notes.length];action.params={...action.params,remark};const index=(point.atPoint||[]).indexOf(action),configured=(point.configuredActions||[]).find(a=>a.id===point.id+':original:'+index);if(configured)configured.params={...configured.params,remark}}}})();

// Example receipts for the other patrol-dog point actions.
(()=>{
 const record=window.JDTaskResultSeed.find(r=>r.key==='fixed:TASK-001:R01');
 for(const [index,actions] of [
  [1,[['stay',{duration:15}],['speech',{content:'请注意园区作业安全',volume:75,count:2}],['warning',{mode:'红蓝交替',duration:8}]]],
  [2,[['light',{duration:20}],['flash',{duration:5}]]]
 ]){
  const point=record?.points[index];if(!point)continue;
  point.configuredActions??=[];point.actionResults??=[];
  for(const [type,params] of actions){
   const id=point.id+':demo:'+type;
   point.configuredActions.push({id,type,params});
   point.actionResults.push({actionId:id,type,resultStatus:'success'});
  }
 }
})();

// Priority interruption example: completed evidence stays available.
(()=>{const original=window.JDTaskResultSeed.find(r=>r.type==='fixed'&&r.status==='已完成'&&r.points?.length>1);if(!original)return;const r=JSON.parse(JSON.stringify(original));r.key='fixed:priority-interrupted-example';r.sourceId='PRIORITY-STOP-01';delete r.recordId;r.name='月台巡逻（高优先级打断示例）';r.status='已取消';r.priority=1;r.interruptedByPriority=true;r.reason='被高优先级任务打断，本次执行已停止';r.loopCount=3;r.round=1;r.remainingLoopsStopped=true;r.totalPoints=r.points.length;r.successPoints=2;r.end='2026-12-15 10:09:00';r.duration='9分';r.points.forEach((p,i)=>{if(i<2)return;p.status='skipped';p.arrivalStatus='未执行';p.atPoint=[];p.transit=[];p.actionResults=[]});r.alerts=(r.alerts||[]).filter(x=>r.points.slice(0,2).some(p=>p.id===x.pointId));r.recognitions=(r.recognitions||[]).filter(x=>r.points.slice(0,2).some(p=>p.id===x.pointId));window.JDTaskResultSeed.push(r)})();

// Jiushi reports recognition evidence at points and during travel.
window.JDTaskResultSeed.push({
 key:'fixed:JIUSHI-SAMPLE:01',type:'fixed',sourceId:'JIUSHI-01',name:'园区周界巡逻（九识）',
 device:'九识无人车 01',deviceKey:'unmanned',deviceCode:'DEV-RB-2026-001',origin:'anghong',
 map:'马驹桥园区·园区总图',mapVersion:'v12',status:'已完成',duration:'8分25秒',
 start:'2026-12-16 09:15:00',end:'2026-12-16 09:23:25',totalPoints:3,successPoints:3,
 points:[
  {id:'jiushi-gate',pointName:'园区正门岗',status:'success',coord:{x:18,y:30},atPoint:[
   {type:'photo',time:'09:16:25',resultStatus:'success',media:{type:'image',url:'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=600&h=400',time:'09:16:25',photoRemark:'记录园区正门岗现场通行情况。'}}
  ],transit:[]},
  {id:'jiushi-dock',pointName:'3号库装卸月台',status:'success',coord:{x:35,y:44},atPoint:[],transit:[]},
  {id:'jiushi-fire',pointName:'西侧消防通道',status:'success',coord:{x:23,y:72},atPoint:[],transit:[]}
 ],
 recognitions:[{id:'JIUSHI-N01',img:'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&q=80&w=600&h=400',algorithm:'smoking',type:'抽烟识别',pointId:'jiushi-gate',location:'园区正门岗',time:'09:16:20'}],
 alerts:[
  {id:'JIUSHI-A01',img:'https://images.unsplash.com/photo-1610065094982-fdbb3e5cb420?auto=format&fit=crop&q=80&w=600&h=400',algorithm:'smoking',type:'抽烟识别',pointId:'jiushi-dock',location:'3号库装卸月台',time:'09:20:10',grid:{x:35,y:44}},
  {id:'JIUSHI-A02',img:'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=600&h=400',algorithm:'roadWaste',type:'路面垃圾识别',source:'transit',location:'月台至消防通道',time:'09:21:30',grid:{x:30,y:57}}
 ]
});
window.JDTaskResultSeed.push({
 key:'temp:CLEAN-GARBAGE:01',type:'temp',sourceId:'CLEAN-GARBAGE-01',name:'仓库月台垃圾告警 · 区域清扫',
 templateId:'垃圾告警区域清扫',device:'有鹿清洁车 01',deviceKey:'cleaner',origin:'anghong',
 map:'马驹桥园区·园区总图',mapVersion:'v12',workKind:'cleaning',status:'已完成',
 start:'2026-12-16 11:10:00',end:'2026-12-16 11:22:00',duration:'12分钟',coveragePercent:96,
 eventLocation:'仓库月台东侧',triggerRef:'ROB-20261216-0003',
 cleanAreas:[{name:'仓库月台清扫区',boundary:[{x:44,y:42},{x:58,y:42},{x:58,y:53},{x:44,y:53}]}],points:[],alerts:[],recognitions:[],
 trajectory:[{x:39,y:54},{x:46,y:54},{x:46,y:44},{x:55,y:44},{x:55,y:50},{x:48,y:50}],
 steps:[{name:'清扫',params:'清扫区域：仓库月台清扫区'}]
});
window.JDTaskResultSeed.forEach(r=>JDTaskRules.normalizeRecord(r));
