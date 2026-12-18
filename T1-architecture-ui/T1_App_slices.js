// T1: Design and implement a modern cross-platform app architecture with reusable components
// Exact lines extracted from App_3.js (2566 lines)

/* L0001 */ import React, { useState, useEffect } from 'react';
/* L0002 */ 
/* L0003 */ import {
/* L0004 */   View,
/* L0005 */   Text,
/* L0006 */   TextInput,
/* L0007 */   TouchableOpacity,
/* L0008 */   ScrollView,
/* L0009 */   SafeAreaView,
/* L0010 */   StatusBar,
/* L0011 */   StyleSheet,
/* L0012 */   Alert,
/* L0013 */   KeyboardAvoidingView,
/* L0014 */   Platform,
/* L0015 */   Linking,
/* L0016 */ } from 'react-native';
/* L0017 */ 
/* L0018 */ import {
/* L0019 */   createUserWithEmailAndPassword,
/* L0020 */   signInWithEmailAndPassword,
/* L0021 */   sendPasswordResetEmail,
/* L0022 */   signOut,
/* L0023 */   updateProfile,
/* L0024 */   onAuthStateChanged,
/* L0025 */ } from 'firebase/auth';
/* L0026 */ 
/* L0027 */ import {
/* L0028 */   doc,
/* L0029 */   setDoc,
/* L0030 */   getDoc,
/* L0031 */   collection,
/* L0032 */   addDoc,
/* L0033 */   updateDoc,
/* L0034 */   deleteDoc,
/* L0035 */   query,
/* L0036 */   where,
/* L0037 */   onSnapshot,
/* L0038 */   serverTimestamp,
/* L0039 */ } from 'firebase/firestore';
/* L0048 */   handleNotification: async () => ({
/* L0049 */     shouldShowAlert: true,
/* L0050 */     shouldPlaySound: true,
/* L0051 */     shouldSetBadge: false,
/* L0052 */   }),
/* L0053 */ });
/* L0054 */ 
/* L0055 */ const CACHE_KEYS = {
/* L0056 */   PROFILE: 'megthiran_profile',
/* L0057 */   TASKS: 'megthiran_tasks',
/* L0058 */   LEARNING: 'megthiran_learning',
/* L0059 */   ATTENDANCE: 'megthiran_attendance',
/* L0060 */   SYNC_QUEUE: 'megthiran_sync_queue',
/* L0061 */ };
/* L0062 */ 
/* L0063 */ 
/* L0064 */ // ========================================
/* L0065 */ // LEARNING MODULES
/* L0066 */ // ========================================
/* L0067 */ 
/* L0068 */ const COURSES = [
/* L0069 */   {
/* L0070 */     id: 'java',
/* L0071 */     title: 'Java Programming',
/* L0072 */     icon: '☕',
/* L0073 */     description: 'Learn Java fundamentals, OOP and programming.',
/* L0074 */     lessons: [
/* L0075 */       'Introduction to Java',
/* L0076 */       'Variables and Data Types',
/* L0077 */       'Conditional Statements',
/* L0078 */       'Loops',
/* L0079 */       'Object Oriented Programming',
/* L0080 */     ],
/* L0081 */   },
/* L0082 */   {
/* L0083 */     id: 'python',
/* L0084 */     title: 'Python Programming',
/* L0085 */     icon: '🐍',
/* L0086 */     description: 'Learn Python programming from the basics.',
/* L0087 */     lessons: [
/* L0088 */       'Introduction to Python',
/* L0089 */       'Variables and Data Types',
/* L0090 */       'Conditions and Loops',
/* L0091 */       'Functions',
/* L0092 */       'Python Projects',
/* L0093 */     ],
/* L0094 */   },
/* L0095 */   {
/* L0096 */     id: 'web',
/* L0097 */     title: 'Web Development',
/* L0098 */     icon: '🌐',
/* L0099 */     description: 'Build websites using HTML, CSS and JavaScript.',
/* L0100 */     lessons: [
/* L0101 */       'HTML Basics',
/* L0102 */       'CSS Styling',
/* L0103 */       'JavaScript Basics',
/* L0104 */       'DOM Manipulation',
/* L0105 */       'Build a Website',
/* L0106 */     ],
/* L0107 */   },
/* L0108 */   {
/* L0109 */     id: 'aiml',
/* L0110 */     title: 'AI & Machine Learning',
/* L0111 */     icon: '🤖',
/* L0112 */     description: 'Explore artificial intelligence and machine learning.',
/* L0113 */     lessons: [
/* L0114 */       'Introduction to AI',
/* L0115 */       'Python for ML',
/* L0116 */       'Data Preparation',
/* L0117 */       'Machine Learning Basics',
/* L0118 */       'Build a Simple ML Model',
/* L0119 */     ],
/* L0120 */   },
/* L0121 */ ];
/* L0122 */ 
/* L0123 */ // ========================================
/* L0124 */ // DATE HELPERS
/* L0125 */ // ========================================
/* L0126 */ 
/* L0127 */ const todayString = () => {
/* L0128 */   const d = new Date();
/* L0129 */ 
/* L0130 */   return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/* L0131 */ };
/* L0132 */ 
/* L0133 */ const dateToInputValue = (value) => {
/* L0134 */   if (!value) return '';
/* L0135 */ 
/* L0136 */   if (typeof value === 'string') return value.slice(0, 10);
/* L0137 */ 
/* L0138 */   if (value instanceof Date) {
/* L0139 */     return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
/* L0140 */   }
/* L0141 */ 
/* L0142 */   if (typeof value.toDate === 'function') {
/* L0143 */     return dateToInputValue(value.toDate());
/* L0144 */   }
/* L0145 */ 
/* L0146 */   if (typeof value.seconds === 'number') {
/* L0147 */     return dateToInputValue(new Date(value.seconds * 1000));
/* L0148 */   }
/* L0149 */ 
/* L0150 */   return '';
/* L0151 */ };
/* L0152 */ 
/* L0153 */ const formatDate = (value) => {
/* L0154 */   if (!value) return 'Not specified';
/* L0155 */ 
/* L0156 */   if (typeof value === 'string') return value;
/* L0157 */ 
/* L0158 */   if (value instanceof Date) return value.toLocaleDateString();
/* L0159 */ 
/* L0160 */   if (typeof value.toDate === 'function') {
/* L0161 */     return value.toDate().toLocaleDateString();
/* L0171 */ const getDateSortValue = (value) => {
/* L0222 */ 
/* L0324 */               completedLessons: item.completedLessons,
/* L0400 */             const cachedProfile = await loadCache(CACHE_KEYS.PROFILE);
/* L0556 */       },
/* L0648 */ // ========================================
/* L0675 */ 
/* L0676 */         if (!res.ok) return null;
/* L0677 */         return res.json();
/* L0678 */       })
/* L0679 */     );
/* L0680 */ 
/* L0681 */     setTechUpdates(stories.filter(Boolean));
/* L0682 */     setLastUpdated(new Date().toLocaleTimeString());
/* L0683 */ 
/* L0684 */   } catch (error) {
/* L0685 */     setApiError(error.message);
/* L0686 */   } finally {
/* L0687 */     setApiLoading(false);
/* L0688 */   }
/* L0689 */ };
/* L0690 */ 
/* L0691 */ 
/* L0692 */ 
/* L0693 */ // ========================================
/* L0694 */ // REST API - AUTOMATIC DATA FETCH
/* L0695 */ // ========================================
/* L0696 */ 
/* L0697 */ useEffect(() => {
/* L0698 */   if (
/* L0699 */     screen === 'dashboard' &&
/* L0700 */     studentProfile?.role !== 'admin'
/* L0701 */   ) {
/* L0702 */     fetchTechUpdates();
/* L0703 */   }
/* L0704 */ }, [screen, studentProfile?.role]);
/* L0705 */   // ========================================
/* L0706 */   // AUTHENTICATION
/* L0707 */   // ========================================
/* L0708 */ 
/* L0709 */   const handleAuth = async () => {
/* L0710 */     if (loading) return;
/* L0711 */ 
/* L0712 */     const cleanEmail = email.trim().toLowerCase();
/* L0713 */ 
/* L0714 */     if (!cleanEmail || !cleanEmail.includes('@')) {
/* L0715 */       setMessage('Enter a valid email address.');
/* L0716 */       return;
/* L0717 */     }
/* L1026 */ 
/* L1173 */   const totalLessons = COURSES.reduce(
/* L1278 */ 
/* L1344 */ 
/* L1376 */         <Text style={styles.smallText}>
/* L1377 */           Intern: {task.assignedToName || getInternName(task.userId)}
/* L1378 */         </Text>
/* L1379 */ 
/* L1380 */         <Text style={styles.smallText}>
/* L1381 */           {task.assignedToEmail || getInternEmail(task.userId)}
/* L1382 */         </Text>
/* L1383 */ 
/* L1384 */         <Text style={styles.smallText}>
/* L1385 */           Due: {formatDate(task.dueDate)}
/* L1386 */         </Text>
/* L1387 */ 
/* L1388 */         <Text
/* L1389 */           style={{
/* L1390 */             color:
/* L1391 */               task.priority === 'High'
/* L1392 */                 ? '#FF7777'
/* L1393 */                 : task.priority === 'Low'
/* L1394 */                 ? '#62D6A5'
/* L1395 */                 : '#FFAD62',
/* L1396 */             fontSize: 11,
/* L1397 */             marginTop: 6,
/* L1398 */           }}
/* L1399 */         >
/* L1400 */           {task.priority || 'Medium'} Priority
/* L1401 */         </Text>
/* L1402 */       </View>
/* L1403 */ 
/* L1404 */       <View style={styles.adminTaskActions}>
/* L1405 */         <View
/* L1406 */           style={[
/* L1407 */             styles.statusBadge,
/* L1408 */             task.completed
/* L1409 */               ? styles.completedBadge
/* L1410 */               : styles.pendingBadge,
/* L1411 */           ]}
/* L1412 */         >
/* L1413 */           <Text
/* L1414 */             style={[
/* L1415 */               styles.statusBadgeText,
/* L1416 */               task.completed
/* L1417 */                 ? styles.completedBadgeText
/* L1418 */                 : styles.pendingBadgeText,
/* L1419 */             ]}
/* L1420 */           >
/* L1421 */             {task.completed ? 'COMPLETED' : 'PENDING'}
/* L1422 */           </Text>
/* L1423 */         </View>
/* L1424 */ 
/* L1425 */         <TouchableOpacity onPress={() => editTask(task)}>
/* L1426 */           <Text style={styles.edit}>EDIT</Text>
/* L1427 */         </TouchableOpacity>
/* L1428 */ 
/* L1429 */         <TouchableOpacity onPress={() => removeTask(task.id)}>
/* L1430 */           <Text style={styles.delete}>DELETE</Text>
/* L1431 */         </TouchableOpacity>
/* L1432 */       </View>
/* L1433 */     </View>
/* L1434 */   );
/* L1435 */ 
/* L1436 */   // ========================================
/* L1437 */   // ADMIN TASK FORM
/* L1438 */   // ========================================
/* L1439 */ 
/* L1440 */   const TaskForm = () => (
/* L1441 */     <View style={styles.panel}>
/* L1442 */       <Text style={styles.panelTitle}>
/* L1443 */         {editingTaskId ? 'Edit Assignment' : 'Create New Assignment'}
/* L1444 */       </Text>
/* L1445 */ 
/* L1446 */       <Text style={styles.label}>TASK TITLE</Text>
/* L1447 */ 
/* L1448 */       <TextInput
/* L1449 */         style={styles.input}
/* L1450 */         placeholder="Enter task name"
/* L1451 */         placeholderTextColor="#71809C"
/* L1452 */         value={taskTitle}
/* L1453 */         onChangeText={setTaskTitle}
/* L1454 */       />
/* L1455 */ 
/* L1456 */       <Text style={styles.label}>DUE DATE</Text>
/* L1457 */ 
/* L1458 */       <TextInput
/* L1459 */         style={styles.input}
/* L1460 */         placeholder="YYYY-MM-DD"
/* L1461 */         placeholderTextColor="#71809C"
/* L1462 */         value={taskDate}
/* L1463 */         onChangeText={setTaskDate}
/* L1464 */       />
/* L1465 */ 
/* L1466 */       <Text style={styles.label}>PRIORITY</Text>
/* L1467 */ 
/* L1468 */       <View style={styles.priorityRow}>
/* L1469 */         {['Low', 'Medium', 'High'].map(p => (
/* L1470 */           <TouchableOpacity
/* L1471 */             key={p}
/* L1472 */             onPress={() => setTaskPriority(p)}
/* L1473 */             style={[
/* L1474 */               styles.priorityButton,
/* L1475 */               taskPriority === p && styles.priorityActive,
/* L1476 */             ]}
/* L1477 */           >
/* L1478 */             <Text style={styles.priorityText}>{p}</Text>
/* L1479 */           </TouchableOpacity>
/* L1480 */         ))}
/* L1481 */       </View>
/* L1482 */ 
/* L1483 */       {!editingTaskId && (
/* L1484 */         <>
/* L1485 */           <Text style={styles.label}>ASSIGN TASK TO</Text>
/* L1486 */ 
/* L1487 */           <TouchableOpacity
/* L1488 */             style={[
/* L1489 */               styles.assignmentOption,
/* L1490 */               assignmentMode === 'single' && styles.assignmentActive,
/* L1491 */             ]}
/* L1492 */             onPress={() => setAssignmentMode('single')}
/* L1493 */           >
/* L1494 */             <View style={styles.assignmentRadio}>
/* L1495 */               {assignmentMode === 'single' && (
/* L1496 */                 <View style={styles.assignmentRadioInner} />
/* L1497 */               )}
/* L1498 */             </View>
/* L1499 */ 
/* L1500 */             <View style={{ flex: 1 }}>
/* L1501 */               <Text style={styles.assignmentTitle}>
/* L1502 */                 One selected intern
/* L1503 */               </Text>
/* L1504 */               <Text style={styles.smallText}>
/* L1505 */                 Assign to an individual intern.
/* L1506 */               </Text>
/* L1507 */             </View>
/* L1508 */           </TouchableOpacity>
/* L1509 */ 
/* L1510 */           <TouchableOpacity
/* L1511 */             style={[
/* L1512 */               styles.assignmentOption,
/* L1513 */               assignmentMode === 'all' && styles.assignmentActive,
/* L1514 */             ]}
/* L1515 */             onPress={() => setAssignmentMode('all')}
/* L1516 */           >
/* L1517 */             <View style={styles.assignmentRadio}>
/* L1518 */               {assignmentMode === 'all' && (
/* L1519 */                 <View style={styles.assignmentRadioInner} />
/* L1520 */               )}
/* L1521 */             </View>
/* L1522 */ 
/* L1523 */             <View style={{ flex: 1 }}>
/* L1524 */               <Text style={styles.assignmentTitle}>
/* L1525 */                 All registered interns
/* L1526 */               </Text>
/* L1527 */               <Text style={styles.smallText}>
/* L1528 */                 Create an individual task for every intern.
/* L1529 */               </Text>
/* L1530 */             </View>
/* L1531 */           </TouchableOpacity>
/* L1532 */ 
/* L1533 */           {assignmentMode === 'single' && (
/* L1534 */             <>
/* L1535 */               <Text style={styles.label}>SELECT INTERN</Text>
/* L1536 */ 
/* L1537 */               {adminInterns.map(intern => {
/* L1538 */                 const id = intern.uid || intern.id;
/* L1539 */                 const selected = selectedInternId === id;
/* L1540 */ 
/* L1541 */                 return (
/* L1542 */                   <TouchableOpacity
/* L1543 */                     key={id}
/* L1544 */                     style={[
/* L1545 */                       styles.internSelectCard,
/* L1546 */                       selected && styles.internSelectActive,
/* L1547 */                     ]}
/* L1548 */                     onPress={() => setSelectedInternId(id)}
/* L1549 */                   >
/* L1550 */                     <View style={styles.internAvatar}>
/* L1551 */                       <Text style={styles.internAvatarText}>
/* L1552 */                         {(intern.name || 'S').charAt(0).toUpperCase()}
/* L1553 */                       </Text>
/* L1554 */                     </View>
/* L1555 */ 
/* L1556 */                     <View style={{ flex: 1 }}>
/* L1557 */                       <Text style={styles.internName}>
/* L1558 */                         {intern.name || 'Unnamed Intern'}
/* L1559 */                       </Text>
/* L1560 */ 
/* L1561 */                       <Text style={styles.smallText}>
/* L1562 */                         {intern.email || 'No email'}
/* L1563 */                       </Text>
/* L1564 */                     </View>
/* L1565 */ 
/* L1566 */                     <Text style={styles.selectionCheck}>
/* L1567 */                       {selected ? '✓' : '○'}
/* L1568 */                     </Text>
/* L1569 */                   </TouchableOpacity>
/* L1570 */                 );
/* L1571 */               })}
/* L1572 */ 
/* L1573 */               {adminInterns.length === 0 && (
/* L1574 */                 <Text style={styles.empty}>
/* L1575 */                   No registered interns available.
/* L1576 */                 </Text>
/* L1577 */               )}
/* L1578 */             </>
/* L1579 */           )}
/* L1580 */ 
/* L1581 */           {assignmentMode === 'all' && (
/* L1582 */             <Text style={styles.assignmentInfo}>
/* L1583 */               This task will be created separately for all {adminStudentCount} registered interns.
/* L1584 */             </Text>
/* L1585 */           )}
/* L1586 */         </>
/* L1587 */       )}
/* L1588 */ 
/* L1589 */       {editingTaskId && (
/* L1590 */         <Text style={styles.assignmentInfo}>
/* L1591 */           Editing this task will not change its assigned intern.
/* L1592 */         </Text>
/* L1593 */       )}
/* L1594 */ 
/* L1595 */       <TouchableOpacity style={styles.button} onPress={saveTask}>
/* L1596 */         <Text style={styles.buttonText}>
/* L1597 */           {editingTaskId ? 'UPDATE TASK' : 'CREATE ASSIGNMENT'}
/* L1598 */         </Text>
/* L1599 */       </TouchableOpacity>
/* L1600 */ 
/* L1601 */       <TouchableOpacity
/* L1602 */         style={styles.cancelButton}
/* L1603 */         onPress={resetTaskForm}
/* L1604 */       >
/* L1605 */         <Text style={styles.cancelText}>CANCEL</Text>
/* L1606 */       </TouchableOpacity>
/* L1607 */     </View>
/* L1608 */   );
/* L1609 */ 
/* L1610 */   // ========================================
/* L1611 */   // STUDENT HOME SCREEN
/* L1612 */   // ========================================
/* L1613 */ 
/* L1614 */   const HomeScreen = () => (
/* L1615 */     <>
/* L1616 */       <Text style={styles.eyebrow}>
/* L1617 */         YOUR INTERNSHIP JOURNEY
/* L1618 */       </Text>
/* L1619 */ 
/* L1620 */       <Text style={styles.welcome}>
/* L1621 */         Hello, {studentName} 👋
/* L1622 */       </Text>
/* L1623 */ 
/* L1624 */       <Text style={styles.muted}>
/* L1625 */         Ready to achieve something great today?
/* L1626 */       </Text>
/* L1627 */ 
/* L1628 */       <View style={styles.progressPanel}>
/* L1629 */         <Text style={styles.panelCaption}>
/* L1630 */           OVERALL LEARNING PROGRESS
/* L1631 */         </Text>
/* L1632 */ 
/* L1633 */         <Text style={styles.bigNumber}>
/* L1634 */           {learningPercentage}%
/* L1635 */         </Text>
/* L1636 */ 
/* L1637 */         <View style={styles.progressTrack}>
/* L1638 */           <View
/* L1639 */             style={[
/* L1640 */               styles.progressFill,
/* L1641 */               { width: `${learningPercentage}%` },
/* L1642 */             ]}
/* L1643 */           />
/* L1644 */         </View>
/* L1645 */ 
/* L1646 */         <Text style={styles.smallText}>
/* L1647 */           {completedLessonCount} of {totalLessons} lessons completed
/* L1648 */         </Text>
/* L1649 */       </View>
/* L1650 */ 
/* L1651 */       <SectionTitle>YOUR OVERVIEW</SectionTitle>
/* L1652 */ 
/* L1653 */       <View style={styles.statsGrid}>
/* L1654 */         <StatCard title="Total Tasks" value={tasks.length} icon="☷" />
/* L1655 */         <StatCard title="Completed" value={completedTasks} icon="✓" />
/* L1656 */         <StatCard title="Pending" value={pendingTasks} icon="◷" />
/* L1657 */         <StatCard title="Attendance" value={`${attendancePercentage}%`} icon="▣" />
/* L1658 */       </View>
/* L1659 */ 
/* L1660 */       <SectionTitle>RECENT TASKS</SectionTitle>
/* L1661 */ 
/* L1662 */       {tasks.slice(0, 3).map(task => (
/* L1663 */         <TaskCard key={task.id} task={task} />
/* L1664 */       ))}
/* L1665 */ 
/* L1666 */       {tasks.length === 0 && (
/* L1667 */         <Text style={styles.empty}>
/* L1668 */           No tasks assigned yet.
/* L1669 */         </Text>
/* L1670 */       )}
/* L1671 */ 
/* L1672 */       <SectionTitle>LEARNING HUB</SectionTitle>
/* L1673 */ 
/* L1674 */       <TouchableOpacity
/* L1675 */         style={styles.button}
/* L1676 */         onPress={() => {
/* L1677 */           setSelectedCourse(null);
/* L1678 */           setTab('Learning');
/* L1679 */         }}
/* L1680 */       >
/* L1681 */         <Text style={styles.buttonText}>
/* L1682 */           EXPLORE COURSES →
/* L1683 */         </Text>
/* L1684 */       </TouchableOpacity>
/* L1685 */       {/* ========================================
/* L1686 */     REST API - TECH UPDATES
/* L1687 */ ======================================== */}
/* L1688 */ 
/* L1689 */ <SectionTitle>TECH UPDATES</SectionTitle>
/* L1690 */ 
/* L1691 */ <View style={styles.progressPanel}>
/* L1692 */   <Text style={styles.panelCaption}>
/* L1693 */     LATEST UPDATES
/* L1694 */   </Text>
/* L1695 */ 
/* L1696 */   {apiLoading && (
/* L1697 */     <Text style={styles.smallText}>
/* L1698 */       Loading tech updates...
/* L1699 */     </Text>
/* L1700 */   )}
/* L1701 */ 
/* L1702 */   {!!apiError && (
/* L1703 */     <Text style={{ color: '#FF7777', marginTop: 10 }}>
/* L1704 */       {apiError}
/* L1705 */     </Text>
/* L1706 */   )}
/* L1707 */ 
/* L1708 */ 
/* L1709 */ {!apiLoading && techUpdates.map(item => (
/* L1710 */   <TouchableOpacity
/* L1711 */     key={item.id}
/* L1712 */     activeOpacity={0.7}
/* L1713 */     onPress={() => {
/* L1714 */       if (item.url) {
/* L1715 */         Linking.openURL(item.url).catch(() => {
/* L1716 */           Alert.alert(
/* L1717 */             'Error',
/* L1718 */             'Unable to open this article.'
/* L1719 */           );
/* L1720 */         });
/* L1721 */       }
/* L1722 */     }}
/* L1723 */     style={{
/* L1724 */       paddingVertical: 14,
/* L1725 */       borderBottomWidth: 1,
/* L1726 */       borderBottomColor: '#304563',
/* L1727 */     }}
/* L1728 */   >
/* L1729 */     <Text style={styles.taskName}>
/* L1730 */       {item.title}
/* L1731 */     </Text>
/* L1732 */ 
/* L1733 */     <Text style={styles.smallText}>
/* L1734 */       {item.body}
/* L1735 */     </Text>
/* L1736 */ 
/* L1737 */     <Text style={{
/* L1738 */       color: '#8FA8C8',
/* L1739 */       fontSize: 11,
/* L1740 */       marginTop: 8,
/* L1741 */     }}>
/* L1742 */       By {item.author} • {item.readingTime} min read
/* L1743 */     </Text>
/* L1744 */ 
/* L1745 */     <Text style={{
/* L1746 */       color: '#D6AD55',
/* L1747 */       fontSize: 12,
/* L1748 */       marginTop: 5,
/* L1749 */     }}>
/* L1750 */       {item.reactions} reactions • TAP TO READ
/* L1751 */     </Text>
/* L1752 */   </TouchableOpacity>
/* L1753 */ ))}
/* L1754 */ 
/* L1755 */ 
/* L1756 */   {!apiLoading && !apiError && techUpdates.length === 0 && (
/* L1757 */     <Text style={styles.smallText}>
/* L1758 */       No updates available.
/* L1759 */     </Text>
/* L1760 */   )}
/* L1761 */ 
/* L1762 */   <TouchableOpacity
/* L1763 */     style={styles.button}
/* L1764 */     onPress={fetchTechUpdates}
/* L1765 */     disabled={apiLoading}
/* L1766 */   >
/* L1767 */     <Text style={styles.buttonText}>
/* L1768 */       {apiLoading ? 'LOADING...' : 'REFRESH UPDATES'}
/* L1769 */     </Text>
/* L1770 */     {lastUpdated !== '' && (
/* L1771 */   <Text style={styles.smallText}>
/* L1772 */     Last refreshed: {lastUpdated}
/* L1773 */   </Text>
/* L1774 */ )}
/* L1775 */   </TouchableOpacity>
/* L1776 */ </View>
/* L1777 */     </>
/* L1778 */   );
/* L1779 */ 
/* L1780 */   // ========================================
/* L1781 */   // STUDENT TASK SCREEN
/* L1782 */   // ========================================
/* L1783 */ 
/* L1784 */   const TasksScreen = () => (
/* L1785 */     <>
/* L1786 */       <Text style={styles.pageTitle}>My Tasks</Text>
/* L1787 */ 
/* L1788 */       <Text style={styles.muted}>
/* L1789 */         View your assigned internship responsibilities and update your progress.
/* L1790 */       </Text>
/* L1791 */ 
/* L1792 */       <View style={styles.statsGrid}>
/* L1793 */         <StatCard title="Total" value={tasks.length} icon="☷" />
/* L1794 */         <StatCard title="Completed" value={completedTasks} icon="✓" />
/* L1795 */         <StatCard title="Pending" value={pendingTasks} icon="◷" />
/* L1796 */       </View>
/* L1797 */ 
/* L1798 */       <View style={styles.progressPanel}>
/* L1799 */         <Text style={styles.panelCaption}>
/* L1800 */           TASK COMPLETION
/* L1801 */         </Text>
/* L1802 */ 
/* L1803 */         <Text style={styles.bigNumber}>
/* L1804 */           {tasks.length
/* L1805 */             ? Math.round(completedTasks / tasks.length * 100)
/* L1806 */             : 0}%
/* L1807 */         </Text>
/* L1808 */ 
/* L1809 */         <View style={styles.progressTrack}>
/* L1810 */           <View
/* L1811 */             style={[
/* L1812 */               styles.progressFill,
/* L1813 */               {
/* L1814 */                 width: `${tasks.length
/* L1815 */                   ? completedTasks / tasks.length * 100
/* L1816 */                   : 0}%`,
/* L1817 */               },
/* L1818 */             ]}
/* L1819 */           />
/* L1820 */         </View>
/* L1821 */       </View>
/* L1822 */ 
/* L1823 */       <SectionTitle>YOUR ASSIGNED TASKS</SectionTitle>
/* L1824 */ 
/* L1825 */       {tasks.map(task => (
/* L1826 */         <TaskCard key={task.id} task={task} />
/* L1827 */       ))}
/* L1828 */ 
/* L1829 */       {tasks.length === 0 && (
/* L1830 */         <Text style={styles.empty}>
/* L1831 */           No tasks have been assigned to you yet.
/* L1832 */         </Text>
/* L1833 */       )}
/* L1834 */     </>
/* L1835 */   );
/* L1836 */ 
/* L1837 */   // ========================================
/* L1838 */   // LEARNING SCREEN
/* L1839 */   // ========================================
/* L1840 */ 
/* L1841 */   const LearningScreen = () => {
/* L1842 */     if (selectedCourse) {
/* L1843 */       const course = COURSES.find(
/* L1844 */         c => c.id === selectedCourse
/* L1845 */       );
/* L1846 */ 
/* L1847 */       if (!course) return null;
/* L1848 */ 
/* L1849 */       const done = course.lessons.filter(
/* L1850 */         (_, i) => completedLessons[`${course.id}_${i}`]
/* L1851 */       ).length;
/* L1852 */ 
/* L1853 */       return (
/* L1854 */         <>
/* L1855 */           <TouchableOpacity onPress={() => setSelectedCourse(null)}>
/* L1856 */             <Text style={styles.link}>← Back to courses</Text>
/* L1857 */           </TouchableOpacity>
/* L1858 */ 
/* L1859 */           <Text style={styles.pageTitle}>
/* L1860 */             {course.icon} {course.title}
/* L1861 */           </Text>
/* L1862 */ 
/* L1863 */           <Text style={styles.muted}>{course.description}</Text>
/* L1864 */ 
/* L1865 */           <View style={styles.progressPanel}>
/* L1866 */             <Text style={styles.bigNumber}>
/* L1867 */               {Math.round(done / course.lessons.length * 100)}%
/* L1868 */             </Text>
/* L1869 */ 
/* L1870 */             <Text style={styles.smallText}>
/* L1871 */               {done} of {course.lessons.length} lessons completed
/* L1872 */             </Text>
/* L1873 */ 
/* L1874 */             <View style={styles.progressTrack}>
/* L1875 */               <View
/* L1876 */                 style={[
/* L1877 */                   styles.progressFill,
/* L1878 */                   {
/* L1879 */                     width: `${done / course.lessons.length * 100}%`,
/* L1880 */                   },
/* L1881 */                 ]}
/* L1882 */               />
/* L1883 */             </View>
/* L1884 */           </View>
/* L1885 */ 
/* L1886 */           <SectionTitle>COURSE LESSONS</SectionTitle>
/* L1887 */ 
/* L1888 */           {course.lessons.map((lesson, index) => {
/* L1889 */             const key = `${course.id}_${index}`;
/* L1890 */             const isDone = !!completedLessons[key];
/* L1891 */ 
/* L1892 */             return (
/* L1893 */               <TouchableOpacity
/* L1894 */                 key={key}
/* L1895 */                 style={styles.lessonCard}
/* L1896 */                 activeOpacity={0.7}
/* L1897 */                 onPress={() => toggleLesson(course.id, index)}
/* L1898 */               >
/* L1899 */                 <View
/* L1900 */                   style={[
/* L1901 */                     styles.check,
/* L1902 */                     isDone && styles.checked,
/* L1903 */                   ]}
/* L1904 */                 >
/* L1905 */                   <Text style={styles.checkText}>
/* L1906 */                     {isDone ? '✓' : ''}
/* L1907 */                   </Text>
/* L1908 */                 </View>
/* L1909 */ 
/* L1910 */                 <Text style={styles.lessonText}>{lesson}</Text>
/* L1911 */ 
/* L1912 */                 <Text
/* L1913 */                   style={[
/* L1914 */                     styles.lessonStatus,
/* L1915 */                     isDone && styles.lessonDone,
/* L1916 */                   ]}
/* L1917 */                 >
/* L1918 */                   {isDone ? 'DONE' : 'MARK DONE'}
/* L1919 */                 </Text>
/* L1920 */               </TouchableOpacity>
/* L1921 */             );
/* L1922 */           })}
/* L1923 */         </>
/* L1924 */       );
/* L1925 */     }
/* L1926 */ 
/* L1927 */     return (
/* L1928 */       <>
/* L1929 */         <Text style={styles.pageTitle}>Learning Hub</Text>
/* L1930 */ 
/* L1931 */         <Text style={styles.muted}>
/* L1932 */           Learn new skills and track your progress.
/* L1933 */         </Text>
/* L1934 */ 
/* L1935 */         <View style={styles.progressPanel}>
/* L1936 */           <Text style={styles.panelCaption}>
/* L1937 */             YOUR TOTAL PROGRESS
/* L1938 */           </Text>
/* L1939 */ 
/* L1940 */           <Text style={styles.bigNumber}>
/* L1941 */             {learningPercentage}%
/* L1942 */           </Text>
/* L1943 */ 
/* L1944 */           <View style={styles.progressTrack}>
/* L1945 */             <View
/* L1946 */               style={[
/* L1947 */                 styles.progressFill,
/* L1948 */                 { width: `${learningPercentage}%` },
/* L1949 */               ]}
/* L1950 */             />
/* L1951 */           </View>
/* L1952 */ 
/* L1953 */           <Text style={styles.smallText}>
/* L1954 */             {completedLessonCount} of {totalLessons} lessons completed
/* L1955 */           </Text>
/* L1956 */         </View>
/* L1957 */ 
/* L1958 */         <SectionTitle>AVAILABLE COURSES</SectionTitle>
/* L1959 */ 
/* L1960 */         {COURSES.map(course => {
/* L1961 */           const done = course.lessons.filter(
/* L1962 */             (_, i) => completedLessons[`${course.id}_${i}`]
/* L1963 */           ).length;
/* L1964 */ 
/* L1965 */           return (
/* L1966 */             <TouchableOpacity
/* L1967 */               key={course.id}
/* L1968 */               style={styles.courseCard}
/* L1969 */               onPress={() => setSelectedCourse(course.id)}
/* L1970 */             >
/* L1971 */               <Text style={styles.courseIcon}>{course.icon}</Text>
/* L1972 */ 
/* L1973 */               <Text style={styles.courseTitle}>{course.title}</Text>
/* L1974 */ 
/* L1975 */               <Text style={styles.smallText}>
/* L1976 */                 {course.description}
/* L1977 */               </Text>
/* L1978 */ 
/* L1979 */               <Text style={styles.link}>
/* L1980 */                 {done}/{course.lessons.length} lessons completed
/* L1981 */               </Text>
/* L1982 */ 
/* L1983 */               <View style={styles.progressTrack}>
/* L1984 */                 <View
/* L1985 */                   style={[
/* L1986 */                     styles.progressFill,
/* L1987 */                     {
/* L1988 */                       width: `${done / course.lessons.length * 100}%`,
/* L1989 */                     },
/* L1990 */                   ]}
/* L1991 */                 />
/* L1992 */               </View>
/* L1993 */ 
/* L1994 */               <Text style={styles.link}>OPEN COURSE →</Text>
/* L1995 */             </TouchableOpacity>
/* L1996 */           );
/* L1997 */         })}
/* L1998 */       </>
/* L1999 */     );
/* L2000 */   };
/* L2001 */ 
/* L2002 */   // ========================================
/* L2003 */   // ATTENDANCE SCREEN
/* L2004 */   // ========================================
/* L2005 */ 
/* L2006 */   const AttendanceScreen = () => (
/* L2007 */     <>
/* L2008 */       <Text style={styles.pageTitle}>Attendance</Text>
/* L2009 */ 
/* L2010 */       <Text style={styles.muted}>
/* L2011 */         Track your daily internship attendance.
/* L2012 */       </Text>
/* L2013 */ 
/* L2014 */       <View style={styles.progressPanel}>
/* L2015 */         <Text style={styles.panelCaption}>ATTENDANCE RATE</Text>
/* L2016 */ 
/* L2017 */         <Text style={styles.bigNumber}>
/* L2018 */           {attendancePercentage}%
/* L2019 */         </Text>
/* L2020 */ 
/* L2021 */         <Text style={styles.smallText}>
/* L2022 */           {attendance.length} recorded attendance days
/* L2023 */         </Text>
/* L2024 */       </View>
/* L2025 */ 
/* L2026 */       <View style={styles.panel}>
/* L2027 */         <Text style={styles.panelTitle}>Today's Attendance</Text>
/* L2028 */ 
/* L2029 */         <Text style={styles.muted}>{todayString()}</Text>
/* L2030 */ 
/* L2031 */         <TouchableOpacity
/* L2032 */           style={[
/* L2033 */             styles.button,
/* L2034 */             todayMarked && styles.disabledButton,
/* L2035 */           ]}
/* L2036 */           disabled={todayMarked}
/* L2037 */           onPress={markAttendance}
/* L2038 */         >
/* L2039 */           <Text style={styles.buttonText}>
/* L2040 */             {todayMarked
/* L2041 */               ? '✓ ATTENDANCE MARKED'
/* L2042 */               : 'MARK PRESENT'}
/* L2043 */           </Text>
/* L2044 */         </TouchableOpacity>
/* L2045 */       </View>
/* L2046 */ 
/* L2047 */       <SectionTitle>ATTENDANCE HISTORY</SectionTitle>
/* L2048 */ 
/* L2049 */       {attendance.map(item => (
/* L2050 */         <View key={item.id} style={styles.historyCard}>
/* L2051 */           <View>
/* L2052 */             <Text style={styles.taskName}>
/* L2053 */               {formatDate(item.date)}
/* L2054 */             </Text>
/* L2055 */             <Text style={styles.smallText}>
/* L2056 */               Daily attendance
/* L2057 */             </Text>
/* L2058 */           </View>
/* L2059 */ 
/* L2060 */           <Text style={styles.presentText}>{item.status}</Text>
/* L2061 */         </View>
/* L2062 */       ))}
/* L2063 */ 
/* L2064 */       {attendance.length === 0 && (
/* L2065 */         <Text style={styles.empty}>
/* L2066 */           No attendance records yet.
/* L2067 */         </Text>
/* L2068 */       )}
/* L2069 */     </>
/* L2070 */   );
/* L2071 */ 
/* L2072 */   // ========================================
/* L2073 */   // STUDENT PROFILE
/* L2074 */   // ========================================
/* L2075 */ 
/* L2076 */   const ProfileScreen = () => (
/* L2077 */     <>
/* L2078 */       <Text style={styles.pageTitle}>My Profile</Text>
/* L2079 */ 
/* L2080 */       <View style={styles.profileCard}>
/* L2081 */         <View style={styles.largeAvatar}>
/* L2082 */           <Text style={styles.largeAvatarText}>
/* L2083 */             {studentName.charAt(0).toUpperCase()}
/* L2084 */           </Text>
/* L2085 */         </View>
/* L2086 */ 
/* L2087 */         <Text style={styles.profileName}>{studentName}</Text>
/* L2088 */ 
/* L2089 */         <Text style={styles.muted}>
/* L2090 */           {studentProfile?.email || auth.currentUser?.email}
/* L2091 */         </Text>
/* L2092 */ 
/* L2093 */         <Text style={styles.profileRole}>
/* L2094 */           INTERNSHIP STUDENT
/* L2095 */         </Text>
/* L2096 */ 
/* L2097 */         <Text style={styles.smallText}>
/* L2098 */           Student ID: {studentProfile?.uid}
/* L2099 */         </Text>
/* L2100 */       </View>
/* L2101 */ 
/* L2102 */       <TouchableOpacity style={styles.logoutButton} onPress={logout}>
/* L2103 */         <Text style={styles.logoutText}>LOG OUT</Text>
/* L2104 */       </TouchableOpacity>
/* L2105 */     </>
/* L2106 */   );
/* L2107 */ 
/* L2108 */   // ========================================
/* L2109 */   // ADMIN OVERVIEW
/* L2110 */   // ========================================
/* L2111 */ 
/* L2112 */   const AdminOverviewScreen = () => (
/* L2113 */     <>
/* L2114 */       <Text style={styles.eyebrow}>ADMINISTRATION</Text>
/* L2115 */ 
/* L2116 */       <Text style={styles.welcome}>
/* L2117 */         Welcome, {studentName} 👋
/* L2118 */       </Text>
/* L2119 */ 
/* L2120 */       <Text style={styles.muted}>
/* L2121 */         Here's what's happening in MEGTHIRAN.
/* L2122 */       </Text>
/* L2123 */ 
/* L2124 */       <View style={styles.progressPanel}>
/* L2125 */         <Text style={styles.panelCaption}>
/* L2126 */           INTERN MANAGEMENT
/* L2127 */         </Text>
/* L2128 */ 
/* L2129 */         <Text style={styles.bigNumber}>
/* L2130 */           {adminStudentCount}
/* L2131 */         </Text>
/* L2132 */ 
/* L2133 */         <Text style={styles.smallText}>
/* L2134 */           Registered interns
/* L2135 */         </Text>
/* L2136 */       </View>
/* L2137 */ 
/* L2138 */       <SectionTitle>PLATFORM OVERVIEW</SectionTitle>
/* L2139 */ 
/* L2140 */       <View style={styles.statsGrid}>
/* L2141 */         <StatCard title="Total Interns" value={adminStudentCount} icon="♙" />
/* L2142 */         <StatCard title="Total Tasks" value={allTasks.length} icon="☷" />
/* L2143 */         <StatCard title="Completed Tasks" value={adminCompletedTasks} icon="✓" />
/* L2144 */         <StatCard title="Pending Tasks" value={adminPendingTasks} icon="◷" />
/* L2145 */       </View>
/* L2146 */ 
/* L2147 */       <SectionTitle>RECENT INTERN TASKS</SectionTitle>
/* L2148 */ 
/* L2149 */       {allTasks.slice(0, 5).map(task => (
/* L2150 */         <AdminTaskCard key={task.id} task={task} />
/* L2151 */       ))}
/* L2152 */ 
/* L2153 */       {allTasks.length === 0 && (
/* L2154 */         <Text style={styles.empty}>
/* L2155 */           No tasks have been created yet.
/* L2156 */         </Text>
/* L2157 */       )}
/* L2158 */ 
/* L2159 */       <TouchableOpacity
/* L2160 */         style={styles.button}
/* L2161 */         onPress={() => setAdminTab('Interns')}
/* L2162 */       >
/* L2163 */         <Text style={styles.buttonText}>
/* L2164 */           VIEW ALL INTERNS →
/* L2165 */         </Text>
/* L2166 */       </TouchableOpacity>
/* L2167 */ 
/* L2168 */       <TouchableOpacity
/* L2169 */         style={styles.outlineButton}
/* L2170 */         onPress={() => {
/* L2171 */           resetTaskForm();
/* L2172 */           setAdminTab('Tasks');
/* L2173 */           setShowTaskForm(true);
/* L2174 */         }}
/* L2175 */       >
/* L2176 */         <Text style={styles.link}>
/* L2177 */           + CREATE NEW ASSIGNMENT
/* L2178 */         </Text>
/* L2179 */       </TouchableOpacity>
/* L2180 */     </>
/* L2181 */   );
/* L2182 */ 
/* L2183 */   // ========================================
/* L2184 */   // ADMIN INTERNS SCREEN
/* L2185 */   // ========================================
/* L2186 */ 
/* L2187 */   const AdminInternsScreen = () => (
/* L2188 */     <>
/* L2189 */       <Text style={styles.pageTitle}>Registered Interns</Text>
/* L2190 */ 
/* L2191 */       <Text style={styles.muted}>
/* L2192 */         View all accounts registered on MEGTHIRAN.
/* L2193 */       </Text>
/* L2194 */ 
/* L2195 */       <View style={styles.statsGrid}>
/* L2196 */         <StatCard title="Total Interns" value={adminStudentCount} icon="♙" />
/* L2197 */         <StatCard title="Total Accounts" value={allInterns.length} icon="◎" />
/* L2198 */       </View>
/* L2199 */ 
/* L2200 */       <SectionTitle>ALL REGISTERED ACCOUNTS</SectionTitle>
/* L2201 */ 
/* L2202 */       {allInterns.map(intern => (
/* L2203 */         <View key={intern.id} style={styles.internCard}>
/* L2204 */           <View style={styles.internAvatar}>
/* L2205 */             <Text style={styles.internAvatarText}>
/* L2206 */               {(intern.name || 'S').charAt(0).toUpperCase()}
/* L2207 */             </Text>
/* L2208 */           </View>
/* L2209 */ 
/* L2210 */           <View style={{ flex: 1 }}>
/* L2211 */             <Text style={styles.internName}>
/* L2212 */               {intern.name || 'Unnamed Intern'}
/* L2213 */             </Text>
/* L2214 */ 
/* L2215 */             <Text style={styles.smallText}>
/* L2216 */               {intern.email || 'No email available'}
/* L2217 */             </Text>
/* L2218 */ 
/* L2219 */             <Text style={styles.smallText}>
/* L2220 */               ID: {intern.uid || intern.id}
/* L2221 */             </Text>
/* L2222 */           </View>
/* L2223 */ 
/* L2224 */           <View
/* L2225 */             style={[
/* L2226 */               styles.roleBadge,
/* L2227 */               intern.role === 'admin' && styles.adminRoleBadge,
/* L2228 */             ]}
/* L2229 */           >
/* L2230 */             <Text
/* L2231 */               style={[
/* L2232 */                 styles.roleBadgeText,
/* L2233 */                 intern.role === 'admin' && styles.adminRoleText,
/* L2234 */               ]}
/* L2235 */             >
/* L2236 */               {intern.role === 'admin' ? 'ADMIN' : 'INTERN'}
/* L2237 */             </Text>
/* L2238 */           </View>
/* L2239 */         </View>
/* L2240 */       ))}
/* L2241 */ 
/* L2242 */       {allInterns.length === 0 && (
/* L2243 */         <Text style={styles.empty}>
/* L2244 */           No registered accounts found.
/* L2245 */         </Text>
/* L2246 */       )}
/* L2247 */     </>
/* L2248 */   );
/* L2249 */ 
/* L2250 */   // ========================================
/* L2251 */   // ADMIN TASKS SCREEN
/* L2252 */   // ========================================
/* L2253 */ 
/* L2254 */   const AdminTasksScreen = () => (
/* L2255 */     <>
/* L2256 */       <Text style={styles.pageTitle}>Task Management</Text>
/* L2257 */ 
/* L2258 */       <Text style={styles.muted}>
/* L2259 */         Create assignments and monitor intern progress.
/* L2260 */       </Text>
/* L2261 */ 
/* L2262 */       <View style={styles.statsGrid}>
/* L2263 */         <StatCard title="Total Tasks" value={allTasks.length} icon="☷" />
/* L2264 */ 
/* L2265 */         <StatCard title="Completed" value={adminCompletedTasks} icon="✓" />
/* L2266 */ 
/* L2267 */         <StatCard title="Pending" value={adminPendingTasks} icon="◷" />
/* L2268 */ 
/* L2269 */         <StatCard title="Interns" value={adminStudentCount} icon="♙" />
/* L2270 */       </View>
/* L2271 */ 
/* L2272 */       <TouchableOpacity
/* L2273 */         style={styles.button}
/* L2274 */         onPress={() => {
/* L2275 */           if (showTaskForm) {
/* L2276 */             resetTaskForm();
/* L2277 */           } else {
/* L2278 */             resetTaskForm();
/* L2279 */             setShowTaskForm(true);
/* L2280 */           }
/* L2281 */         }}
/* L2282 */       >
/* L2283 */         <Text style={styles.buttonText}>
/* L2284 */           {showTaskForm ? 'CLOSE FORM' : '+ CREATE NEW ASSIGNMENT'}
/* L2285 */         </Text>
/* L2286 */       </TouchableOpacity>
/* L2287 */ 
/* L2288 */       {showTaskForm && <TaskForm />}
/* L2289 */ 
/* L2290 */       <SectionTitle>ALL INTERN ASSIGNMENTS</SectionTitle>
/* L2291 */ 
/* L2292 */       {allTasks.map(task => (
/* L2293 */         <AdminTaskCard key={task.id} task={task} />
/* L2294 */       ))}
/* L2295 */ 
/* L2296 */       {allTasks.length === 0 && (
/* L2297 */         <Text style={styles.empty}>
/* L2298 */           No assignments yet. Create your first task above.
/* L2299 */         </Text>
/* L2300 */       )}
/* L2301 */     </>
/* L2302 */   );
/* L2303 */ 
/* L2304 */   // ========================================
/* L2305 */   // ADMIN PROFILE
/* L2306 */   // ========================================
/* L2307 */ 
/* L2308 */   const AdminProfileScreen = () => (
/* L2309 */     <>
/* L2310 */       <Text style={styles.pageTitle}>Admin Profile</Text>
/* L2311 */ 
/* L2312 */       <View style={styles.profileCard}>
/* L2313 */         <View style={styles.largeAvatar}>
/* L2314 */           <Text style={styles.largeAvatarText}>
/* L2315 */             {studentName.charAt(0).toUpperCase()}
/* L2316 */           </Text>
/* L2317 */         </View>
/* L2318 */ 
/* L2319 */         <Text style={styles.profileName}>{studentName}</Text>
/* L2320 */ 
/* L2321 */         <Text style={styles.muted}>
/* L2322 */           {studentProfile?.email || auth.currentUser?.email}
/* L2323 */         </Text>
/* L2324 */ 
/* L2325 */         <Text style={styles.adminProfileRole}>
/* L2326 */           ADMINISTRATOR
/* L2327 */         </Text>
/* L2328 */ 
/* L2329 */         <Text style={styles.smallText}>
/* L2330 */           Admin ID: {studentProfile?.uid}
/* L2331 */         </Text>
/* L2332 */       </View>
/* L2333 */ 
/* L2334 */       <TouchableOpacity style={styles.logoutButton} onPress={logout}>
/* L2335 */         <Text style={styles.logoutText}>LOG OUT</Text>
/* L2336 */       </TouchableOpacity>
/* L2337 */     </>
/* L2338 */   );
/* L2339 */ 
/* L2340 */   // ========================================
/* L2341 */   // AUTH SCREEN
/* L2342 */   // ========================================
/* L2343 */ 
/* L2344 */   const AuthScreen = () => {
/* L2345 */     const isRegister = screen === 'register';
/* L2346 */     const isForgot = screen === 'forgot';
/* L2347 */ 
/* L2348 */     return (
/* L2349 */       <ScrollView
/* L2350 */         contentContainerStyle={styles.authScroll}
/* L2351 */         keyboardShouldPersistTaps="handled"
/* L2352 */       >
/* L2353 */         <TouchableOpacity
/* L2354 */           onPress={() => {
/* L2355 */             setScreen('welcome');
/* L2356 */             setMessage('');
/* L2357 */           }}
/* L2358 */         >
/* L2359 */           <Text style={styles.link}>← Back</Text>
/* L2360 */         </TouchableOpacity>
/* L2361 */ 
/* L2362 */         <Text style={styles.authBrand}>MEGTHIRAN</Text>
/* L2363 */ 
/* L2364 */         <Text style={styles.headerSub}>INTERN COMPANION</Text>
/* L2365 */ 
/* L2366 */         <View style={styles.authCard}>
/* L2367 */           <Text style={styles.pageTitle}>
/* L2368 */             {isRegister
/* L2369 */               ? 'Create Account'
/* L2370 */               : isForgot
/* L2371 */               ? 'Reset Password'
/* L2372 */               : 'Welcome Back'}
/* L2373 */           </Text>
/* L2374 */ 
/* L2375 */           <Text style={styles.muted}>
/* L2376 */             {isRegister
/* L2377 */               ? 'Start your internship journey.'
/* L2378 */               : isForgot
/* L2379 */               ? 'Enter your email address.'
/* L2380 */               : 'Login to continue.'}
/* L2381 */           </Text>
/* L2382 */ 
/* L2383 */           {isRegister && (
/* L2384 */             <>
/* L2385 */               <Text style={styles.label}>FULL NAME</Text>
/* L2386 */ 
/* L2387 */               <TextInput
/* L2388 */                 style={styles.input}
/* L2389 */                 placeholder="Your name"
/* L2390 */                 placeholderTextColor="#71809C"
/* L2391 */                 value={name}
/* L2392 */                 onChangeText={setName}
/* L2393 */               />
/* L2394 */             </>
/* L2395 */           )}
/* L2396 */ 
/* L2397 */           <Text style={styles.label}>EMAIL ADDRESS</Text>
/* L2398 */ 
/* L2399 */           <TextInput
/* L2400 */             style={styles.input}
/* L2401 */             placeholder="Enter email"
/* L2402 */             placeholderTextColor="#71809C"
/* L2403 */             value={email}
/* L2404 */             onChangeText={setEmail}
/* L2405 */             keyboardType="email-address"
/* L2406 */             autoCapitalize="none"
/* L2407 */             autoCorrect={false}
/* L2408 */           />
/* L2409 */ 
/* L2410 */           {!isForgot && (
/* L2411 */             <>
/* L2412 */               <Text style={styles.label}>PASSWORD</Text>
/* L2413 */ 
/* L2414 */               <View style={styles.passwordRow}>
/* L2415 */                 <TextInput
/* L2416 */                   style={styles.passwordInput}
/* L2417 */                   placeholder="Enter password"
/* L2418 */                   placeholderTextColor="#71809C"
/* L2419 */                   value={password}
/* L2420 */                   onChangeText={setPassword}
/* L2421 */                   secureTextEntry={!showPassword}
/* L2422 */                   autoCapitalize="none"
/* L2423 */                 />
/* L2424 */ 
/* L2425 */                 <TouchableOpacity
/* L2426 */                   onPress={() => setShowPassword(!showPassword)}
/* L2427 */                 >
/* L2428 */                   <Text style={styles.link}>
/* L2429 */                     {showPassword ? 'HIDE' : 'SHOW'}
/* L2430 */                   </Text>
/* L2431 */                 </TouchableOpacity>
/* L2432 */               </View>
/* L2433 */             </>
/* L2434 */           )}
/* L2435 */ 
/* L2436 */           {!!message && (
/* L2437 */             <Text style={styles.errorText}>{message}</Text>
/* L2438 */           )}
/* L2439 */ 
/* L2440 */           <TouchableOpacity
/* L2441 */             style={styles.button}
/* L2442 */             disabled={loading}
/* L2443 */             onPress={handleAuth}
/* L2444 */           >
/* L2445 */             <Text style={styles.buttonText}>
/* L2446 */               {loading
/* L2447 */                 ? 'PLEASE WAIT...'
/* L2448 */                 : isRegister
/* L2449 */                 ? 'CREATE ACCOUNT'
/* L2450 */                 : isForgot
/* L2451 */                 ? 'RESET PASSWORD'
/* L2452 */                 : 'LOGIN'}
/* L2453 */             </Text>
/* L2454 */           </TouchableOpacity>
/* L2455 */ 
/* L2456 */           {!isRegister && !isForgot && (
/* L2457 */             <>
/* L2458 */               <TouchableOpacity
/* L2459 */                 onPress={() => {
/* L2460 */                   setScreen('forgot');
/* L2461 */                   setMessage('');
/* L2462 */                 }}
/* L2463 */               >
/* L2464 */                 <Text style={styles.linkCenter}>
/* L2465 */                   Forgot Password?
/* L2466 */                 </Text>
/* L2467 */               </TouchableOpacity>
/* L2468 */ 
/* L2469 */               <TouchableOpacity
/* L2470 */                 onPress={() => {
/* L2471 */                   setScreen('register');
/* L2472 */                   setMessage('');
/* L2473 */                 }}
/* L2474 */               >
/* L2475 */                 <Text style={styles.linkCenter}>
/* L2476 */                   Create a new account
/* L2477 */                 </Text>
/* L2478 */               </TouchableOpacity>
/* L2479 */             </>
/* L2480 */           )}
/* L2481 */ 
/* L2482 */           {isRegister && (
/* L2483 */             <TouchableOpacity
/* L2484 */               onPress={() => {
/* L2485 */                 setScreen('login');
/* L2486 */                 setMessage('');
/* L2487 */               }}
/* L2488 */             >
/* L2489 */               <Text style={styles.linkCenter}>
/* L2490 */                 Already registered? Login
/* L2491 */               </Text>
/* L2492 */             </TouchableOpacity>
/* L2493 */           )}
/* L2494 */ 
/* L2495 */           {isForgot && (
/* L2496 */             <TouchableOpacity
/* L2497 */               onPress={() => {
/* L2498 */                 setScreen('login');
/* L2499 */                 setMessage('');
/* L2500 */               }}
/* L2501 */             >
/* L2502 */               <Text style={styles.linkCenter}>
/* L2503 */                 Back to Login
/* L2504 */               </Text>
/* L2505 */             </TouchableOpacity>
/* L2506 */           )}
/* L2507 */         </View>
/* L2508 */       </ScrollView>
/* L2509 */     );
/* L2510 */   };
/* L2511 */ 
/* L2512 */   // ========================================
/* L2513 */   // WELCOME SCREEN
/* L2514 */   // ========================================
/* L2515 */ 
/* L2516 */   const WelcomeScreen = () => (
/* L2517 */     <View style={styles.welcomeScreen}>
/* L2518 */       <View style={styles.logo}>
/* L2519 */         <Text style={styles.logoText}>M</Text>
/* L2520 */       </View>
/* L2521 */ 
/* L2522 */       <Text style={styles.authBrand}>MEGTHIRAN</Text>
/* L2523 */ 
/* L2524 */       <Text style={styles.headerSub}>INTERN COMPANION</Text>
/* L2525 */ 
/* L2526 */       <View style={styles.welcomeDivider} />
/* L2527 */ 
/* L2528 */       <Text style={styles.welcomeTitle}>
/* L2529 */         Welcome to Your Journey
/* L2530 */       </Text>
/* L2531 */ 
/* L2532 */       <Text style={styles.welcomeDescription}>
/* L2533 */         Learn, collaborate and grow with your internship experience.
/* L2534 */         Your future starts here.
/* L2535 */       </Text>
/* L2536 */ 
/* L2537 */       <TouchableOpacity
/* L2538 */         style={styles.button}
/* L2539 */         onPress={() => setScreen('login')}
/* L2540 */       >
/* L2541 */         <Text style={styles.buttonText}>GET STARTED →</Text>
/* L2542 */       </TouchableOpacity>
/* L2543 */ 
/* L2544 */       <TouchableOpacity
/* L2545 */         style={styles.outlineButton}
/* L2546 */         onPress={() => setScreen('register')}
/* L2547 */       >
/* L2548 */         <Text style={styles.link}>CREATE AN ACCOUNT</Text>
/* L2549 */       </TouchableOpacity>
/* L2550 */     </View>
/* L2551 */   );
/* L2552 */ 
/* L2553 */     // ========================================
/* L2554 */   // TASK 6 - GROQ AI ASSISTANT
/* L2555 */   // ========================================
/* L2556 */ 
/* L2557 */   const sendAIMessage = async () => {
/* L2558 */     const messageText = aiInput.trim();
/* L2559 */     if (!messageText || aiLoading) return;
/* L2560 */ 
/* L2561 */     const apiKey = process.env.EXPO_PUBLIC_GROQ_API_KEY?.trim();
/* L2562 */     if (!apiKey) {
/* L2563 */       setAiMessages(previous => [
/* L2564 */         ...previous,
/* L2565 */         {
/* L2566 */           id: `error-${Date.now()}`,
/* L2567 */           role: 'model',
/* L2568 */           text: 'Groq API key not loaded. Add EXPO_PUBLIC_GROQ_API_KEY to your root .env and run: npx expo start --go --clear',
/* L2569 */         },
/* L2570 */       ]);
/* L2571 */       setAiInput('');
/* L2572 */       return;
/* L2573 */     }
/* L2574 */ 
/* L2575 */     const userMessage = {
/* L2576 */       id: `user-${Date.now()}`,
/* L2577 */       role: 'user',
/* L2578 */       text: messageText,
/* L2579 */     };
/* L2580 */ 
/* L2581 */     const updatedMessages = [...aiMessages, userMessage];
/* L2582 */ 
/* L2583 */     setAiMessages(updatedMessages);
/* L2584 */     setAiInput('');
/* L2585 */     setAiLoading(true);
/* L2586 */ 
/* L2587 */     try {
/* L2588 */       const history = updatedMessages
/* L2589 */         .filter(
/* L2590 */           item =>
/* L2591 */             (item.role === 'user' || item.role === 'model') &&
/* L2592 */             item.id !== 'welcome' &&
/* L2593 */             !String(item.id).startsWith('error-')
/* L2594 */         )
/* L2595 */         .map(item => ({
/* L2596 */           role: item.role === 'model' ? 'assistant' : 'user',
/* L2597 */           content: item.text,
/* L2598 */         }));
/* L2599 */ 
/* L2600 */       const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
/* L2601 */         method: 'POST',
/* L2602 */         headers: {
/* L2603 */           'Content-Type': 'application/json',
/* L2604 */           Authorization: `Bearer ${apiKey}`,
/* L2605 */         },
/* L2606 */         body: JSON.stringify({
/* L2607 */           model: 'openai/gpt-oss-120b',
/* L2608 */           messages: [
/* L2609 */             {
/* L2610 */               role: 'system',
/* L2611 */               content:
/* L2612 */                 'You are Megthiran AI, a friendly learning and internship assistant inside the MEGTHIRAN Intern Companion app. Help students understand programming, Java, Python, HTML, CSS, JavaScript, AI and machine learning, explain internship tasks, debug code, and create realistic study plans. Explain concepts clearly with beginner-friendly examples. Be supportive and concise. If you are unsure, say so rather than inventing facts.',
/* L2613 */             },
/* L2614 */             ...history,
/* L2615 */           ],
/* L2616 */           max_completion_tokens: 1200,
/* L2617 */         }),
/* L2618 */       });
/* L2619 */ 
/* L2620 */       const data = await response.json();
/* L2621 */       if (!response.ok) {
/* L2622 */         const apiMessage =
/* L2623 */           data?.error?.message || `Groq request failed (${response.status}).`;
/* L2624 */         throw new Error(apiMessage);
/* L2625 */       }
/* L2626 */ 
/* L2627 */       const answer = data?.choices?.[0]?.message?.content?.trim();
/* L2628 */       if (!answer) {
/* L2629 */         throw new Error('The AI returned an empty response. Please try again.');
/* L2630 */       }
/* L2631 */ 
/* L2632 */       setAiMessages(previous => [
/* L2633 */         ...previous,
/* L2634 */         { id: `model-${Date.now()}`, role: 'model', text: answer },
/* L2635 */       ]);
/* L2636 */     } catch (error) {
/* L2637 */       console.log('AI Assistant error:', error);
/* L2638 */       setAiMessages(previous => [
/* L2639 */         ...previous,
/* L2640 */         {
/* L2641 */           id: `error-${Date.now()}`,
/* L2642 */           role: 'model',
/* L2643 */           text: `Sorry, I could not get a response. ${error.message || 'Please check your internet connection and API key.'}`,
/* L2644 */         },
/* L2645 */       ]);
/* L2646 */     } finally {
/* L2647 */       setAiLoading(false);
/* L2648 */     }
/* L2649 */   };
/* L2650 */ 
/* L2651 */ 
/* L2652 */   const AIAssistantScreen = () => (
/* L2653 */     <View style={{ gap: 12 }}>
/* L2654 */       <Text style={styles.pageTitle}>Megthiran AI Assistant</Text>
/* L2655 */       <Text style={styles.muted}>
/* L2656 */         Your learning companion for programming, internship tasks and study plans.
/* L2657 */       </Text>
/* L2658 */ 
/* L2659 */       <View style={{
/* L2660 */         backgroundColor: '#111C31',
/* L2661 */         borderWidth: 1,
/* L2662 */         borderColor: '#263651',
/* L2663 */         borderRadius: 16,
/* L2664 */         overflow: 'hidden',
/* L2665 */       }}>
/* L2666 */         <ScrollView
/* L2667 */           style={{ height: 390 }}
/* L2668 */           contentContainerStyle={{ padding: 14, gap: 12 }}
/* L2669 */           keyboardShouldPersistTaps="handled"
/* L2670 */           nestedScrollEnabled
/* L2671 */         >
/* L2672 */           {aiMessages.map(item => (
/* L2673 */             <View
/* L2674 */               key={item.id}
/* L2675 */               style={{
/* L2676 */                 alignSelf: item.role === 'user' ? 'flex-end' : 'flex-start',
/* L2677 */                 maxWidth: '88%',
/* L2678 */                 backgroundColor: item.role === 'user' ? '#245AA5' : '#1B2942',
/* L2679 */                 borderRadius: 13,
/* L2680 */                 padding: 12,
/* L2681 */               }}
/* L2682 */             >
/* L2683 */               <Text style={{
/* L2684 */                 color: '#FFFFFF',
/* L2685 */                 fontSize: 14,
/* L2686 */                 lineHeight: 21,
/* L2687 */               }}>
/* L2688 */                 {item.text}
/* L2689 */               </Text>
/* L2690 */             </View>
/* L2691 */           ))}
/* L2692 */ 
/* L2693 */           {aiLoading && (
/* L2694 */             <Text style={{ color: '#8FA7C9', fontSize: 13 }}>
/* L2695 */               Megthiran AI is thinking...
/* L2696 */             </Text>
/* L2697 */           )}
/* L2698 */         </ScrollView>
/* L2699 */ 
/* L2700 */         <View style={{
/* L2701 */           flexDirection: 'row',
/* L2702 */           alignItems: 'flex-end',
/* L2703 */           gap: 8,
/* L2704 */           padding: 10,
/* L2705 */           borderTopWidth: 1,
/* L2706 */           borderTopColor: '#263651',
/* L2707 */         }}>
/* L2708 */           <TextInput
/* L2709 */             value={aiInput}
/* L2710 */             onChangeText={setAiInput}
/* L2711 */             placeholder="Ask Megthiran AI..."
/* L2712 */             placeholderTextColor="#7788A3"
/* L2713 */             multiline
/* L2714 */             maxLength={2000}
/* L2715 */             editable={!aiLoading}
/* L2716 */             style={{
/* L2717 */               flex: 1,
/* L2718 */               minHeight: 44,
/* L2719 */               maxHeight: 110,
/* L2720 */               color: '#FFFFFF',
/* L2721 */               backgroundColor: '#0B1428',
/* L2722 */               borderWidth: 1,
/* L2723 */               borderColor: '#30415F',
/* L2724 */               borderRadius: 11,
/* L2725 */               paddingHorizontal: 12,
/* L2726 */               paddingVertical: 10,
/* L2727 */               fontSize: 14,
/* L2728 */             }}
/* L2729 */           />
/* L2730 */           <TouchableOpacity
/* L2731 */             onPress={sendAIMessage}
/* L2732 */             disabled={aiLoading || !aiInput.trim()}
/* L2733 */             style={{
/* L2734 */               height: 44,
/* L2735 */               paddingHorizontal: 16,
/* L2736 */               borderRadius: 11,
/* L2737 */               backgroundColor: aiLoading || !aiInput.trim() ? '#40516B' : '#347FE0',
/* L2738 */               justifyContent: 'center',
/* L2739 */               alignItems: 'center',
/* L2740 */             }}
/* L2741 */           >
/* L2742 */             <Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>
/* L2743 */               SEND
/* L2744 */             </Text>
/* L2745 */           </TouchableOpacity>
/* L2746 */         </View>
/* L2747 */       </View>
/* L2748 */ 
/* L2749 */       <Text style={styles.smallText}>
/* L2750 */         AI responses can contain mistakes. Verify important information.
/* L2751 */       </Text>
/* L2752 */     </View>
/* L2753 */   );
/* L2754 */ 
/* L2755 */   // ========================================
/* L2756 */   // STUDENT BOTTOM NAVIGATION
/* L2757 */   // ========================================
/* L2758 */ 
/* L2759 */   const BottomNav = () => {
/* L2760 */     const items = [
/* L2761 */       ['Home', '⌂'],
/* L2762 */       ['Tasks', '☷'],
/* L2763 */       ['Learning', '▤'],
/* L2764 */       ['Attendance', '▣'],
/* L2765 */       ['AI Assistant', '✦'],
/* L2766 */       ['Profile', '♙'],
/* L2767 */     ];
/* L2768 */ 
/* L2769 */     return (
/* L2770 */       <View style={styles.bottomNav}>
/* L2771 */         {items.map(([label, icon]) => (
/* L2772 */           <TouchableOpacity
/* L2773 */             key={label}
/* L2774 */             style={styles.navItem}
/* L2775 */             onPress={() => {
/* L2776 */               setSelectedCourse(null);
/* L2777 */               setTab(label);
/* L2778 */             }}
/* L2779 */           >
/* L2780 */             <Text
/* L2781 */               style={[
/* L2782 */                 styles.navIcon,
/* L2783 */                 tab === label && styles.activeNav,
/* L2784 */               ]}
/* L2785 */             >
/* L2786 */               {icon}
/* L2787 */             </Text>
/* L2788 */ 
/* L2789 */             <Text
/* L2790 */               style={[
/* L2791 */                 styles.navLabel,
/* L2792 */                 tab === label && styles.activeNav,
/* L2793 */               ]}
/* L2794 */             >
/* L2795 */               {label}
/* L2796 */             </Text>
/* L2797 */           </TouchableOpacity>
/* L2798 */         ))}
/* L2799 */       </View>
/* L2800 */     );
/* L2801 */   };
/* L2802 */ 
/* L2803 */   // ========================================
/* L2804 */   // ADMIN BOTTOM NAVIGATION
/* L2805 */   // ========================================
/* L2806 */ 
/* L2807 */   const AdminBottomNav = () => {
/* L2808 */     const items = [
/* L2809 */       ['Overview', '⌂'],
/* L2810 */       ['Interns', '♙'],
/* L2811 */       ['Tasks', '☷'],
/* L2812 */       ['AI Assistant', '✦'],
/* L2813 */       ['Profile', '◎'],
/* L2814 */     ];
/* L2815 */ 
/* L2816 */     return (
/* L2817 */       <View style={styles.bottomNav}>
/* L2818 */         {items.map(([label, icon]) => (
/* L2819 */           <TouchableOpacity
/* L2820 */             key={label}
/* L2821 */             style={styles.navItem}
/* L2822 */             onPress={() => {
/* L2823 */               if (label !== 'Tasks') resetTaskForm();
/* L2824 */               setAdminTab(label);
/* L2825 */             }}
/* L2826 */           >
/* L2827 */             <Text
/* L2828 */               style={[
/* L2829 */                 styles.navIcon,
/* L2830 */                 adminTab === label && styles.activeNav,
/* L2831 */               ]}
/* L2832 */             >
/* L2833 */               {icon}
/* L2834 */             </Text>
/* L2835 */ 
/* L2836 */             <Text
/* L2837 */               style={[
/* L2838 */                 styles.navLabel,
/* L2839 */                 adminTab === label && styles.activeNav,
/* L2840 */               ]}
/* L2841 */             >
/* L2842 */               {label}
/* L2843 */             </Text>
/* L2844 */           </TouchableOpacity>
/* L2845 */         ))}
/* L2846 */       </View>
/* L2847 */     );
/* L2848 */   };
/* L2849 */ 
/* L2850 */   // ========================================
/* L2851 */   // MAIN RENDER
/* L2852 */   // ========================================
/* L2853 */ 
/* L2854 */   return (
/* L2855 */     <SafeAreaView style={styles.container}>
/* L2856 */       <StatusBar
/* L2857 */         barStyle="light-content"
/* L2858 */         backgroundColor="#0B1224"
/* L2859 */       />
/* L2860 */ 
/* L2861 */       <KeyboardAvoidingView
/* L2862 */         style={{ flex: 1 }}
/* L2863 */         behavior={Platform.OS === 'ios' ? 'padding' : undefined}
/* L2864 */       >
/* L2865 */         {screen === 'welcome' && <WelcomeScreen />}
/* L2866 */ 
/* L2867 */         {(screen === 'login' ||
/* L2868 */           screen === 'register' ||
/* L2869 */           screen === 'forgot') && <AuthScreen />}
/* L2870 */ 
/* L2871 */         {screen === 'dashboard' && (
/* L2872 */           <View style={{ flex: 1 }}>
/* L2873 */             <Header />
/* L2874 */ 
/* L2875 */             <ScrollView
/* L2876 */               style={{ flex: 1 }}
/* L2877 */               contentContainerStyle={styles.scrollContent}
/* L2878 */               keyboardShouldPersistTaps="handled"
/* L2879 */               showsVerticalScrollIndicator={false}
/* L2880 */             >
/* L2881 */               {studentProfile?.role === 'admin' ? (
/* L2882 */                 <>
/* L2883 */                   {adminTab === 'Overview' && <AdminOverviewScreen />}
/* L2884 */                   {adminTab === 'Interns' && <AdminInternsScreen />}
/* L2885 */                   {adminTab === 'Tasks' && <AdminTasksScreen />}
/* L2886 */                   {adminTab === 'AI Assistant' && <AIAssistantScreen />}
/* L2887 */                   {adminTab === 'Profile' && <AdminProfileScreen />}
/* L2888 */                 </>
/* L2889 */               ) : (
/* L2890 */                 <>
/* L2891 */                   {tab === 'Home' && <HomeScreen />}
/* L2892 */                   {tab === 'Tasks' && <TasksScreen />}
/* L2893 */                   {tab === 'Learning' && <LearningScreen />}
/* L2894 */                   {tab === 'AI Assistant' && <AIAssistantScreen />}
/* L2895 */                   {tab === 'Attendance' && <AttendanceScreen />}
/* L2896 */                   {tab === 'Profile' && <ProfileScreen />}
/* L2897 */                 </>
/* L2898 */               )}
/* L2899 */             </ScrollView>
/* L2900 */ 
/* L2901 */             {studentProfile?.role === 'admin'
/* L2902 */               ? <AdminBottomNav />
/* L2903 */               : <BottomNav />}
/* L2904 */           </View>
/* L2905 */         )}
/* L2906 */       </KeyboardAvoidingView>
/* L2907 */     </SafeAreaView>
/* L2908 */   );
/* L2909 */ }
/* L2910 */ 
/* L2911 */ // ========================================
/* L2912 */ // ERROR MESSAGES
/* L2913 */ // ========================================
/* L2914 */ 
/* L2915 */ function getError(error) {
/* L2916 */   switch (error?.code) {
/* L2917 */     case 'auth/email-already-in-use':
/* L2918 */       return 'Email already registered. Please login.';
/* L2919 */ 
/* L2920 */     case 'auth/invalid-email':
/* L2921 */       return 'Invalid email address.';
/* L2922 */ 
/* L2923 */     case 'auth/invalid-credential':
/* L2924 */       return 'Incorrect email or password.';
/* L2925 */ 
/* L2926 */     case 'auth/user-not-found':
/* L2927 */       return 'Account not found.';
/* L2928 */ 
/* L2929 */     case 'auth/weak-password':
/* L2930 */       return 'Password must contain at least 6 characters.';
/* L2931 */ 
/* L2932 */     case 'auth/too-many-requests':
/* L2933 */       return 'Too many attempts. Try again later.';
/* L2934 */ 
/* L2935 */     case 'auth/network-request-failed':
/* L2936 */       return 'Check your internet connection.';
/* L2937 */ 
/* L2938 */     default:
/* L2939 */       return error?.message || 'Something went wrong.';
/* L2940 */   }
/* L2941 */ }
/* L2942 */ 
/* L2943 */ // ========================================
/* L2944 */ // DARK PREMIUM DESIGN
/* L2945 */ // ========================================
/* L2946 */ 
/* L2947 */ const styles = StyleSheet.create({
/* L2948 */ 
/* L2949 */   container: {
/* L2950 */     flex: 1,
/* L2951 */     backgroundColor: '#0B1224',
/* L2952 */   },
/* L2953 */ 
/* L2954 */   header: {
/* L2955 */     height: 68,
/* L2956 */     paddingHorizontal: 20,
/* L2957 */     flexDirection: 'row',
/* L2958 */     justifyContent: 'space-between',
/* L2959 */     alignItems: 'center',
/* L2960 */     borderBottomWidth: 1,
/* L2961 */     borderBottomColor: '#263651',
/* L2962 */   },
/* L2963 */ 
/* L2964 */   headerBrand: {
/* L2965 */     color: '#FFFFFF',
/* L2966 */     fontSize: 19,
/* L2967 */     fontWeight: 'bold',
/* L2968 */     letterSpacing: 2,
/* L2969 */   },
/* L2970 */ 
/* L2971 */   headerSub: {
/* L2972 */     color: '#62A0FF',
/* L2973 */     fontSize: 9,
/* L2974 */     letterSpacing: 3,
/* L2975 */     marginTop: 4,
/* L2976 */   },
/* L2977 */ 
/* L2978 */   avatar: {
/* L2979 */     width: 42,
/* L2980 */     height: 42,
/* L2981 */     borderRadius: 15,
/* L2982 */     backgroundColor: '#247BFE',
/* L2983 */     alignItems: 'center',
/* L2984 */     justifyContent: 'center',
/* L2985 */   },
/* L2986 */ 
/* L2987 */   avatarText: {
/* L2988 */     color: '#FFFFFF',
/* L2989 */     fontSize: 20,
/* L2990 */     fontWeight: 'bold',
/* L2991 */   },
/* L2992 */ 
/* L2993 */   scrollContent: {
/* L2994 */     padding: 20,
/* L2995 */     paddingBottom: 30,
/* L2996 */   },
/* L2997 */ 
/* L2998 */   eyebrow: {
/* L2999 */     color: '#62A0FF',
/* L3000 */     fontSize: 10,
/* L3001 */     letterSpacing: 2,
/* L3002 */     fontWeight: 'bold',
/* L3003 */     marginTop: 10,
/* L3004 */   },
/* L3005 */ 
/* L3006 */   welcome: {
/* L3007 */     color: '#FFFFFF',
/* L3008 */     fontSize: 27,
/* L3009 */     fontWeight: 'bold',
/* L3010 */     marginTop: 10,
/* L3011 */   },
/* L3012 */ 
/* L3013 */   muted: {
/* L3014 */     color: '#94A3B8',
/* L3015 */     fontSize: 12,
/* L3016 */     lineHeight: 20,
/* L3017 */     marginTop: 6,
/* L3018 */   },
/* L3019 */ 
/* L3020 */   pageTitle: {
/* L3021 */     color: '#FFFFFF',
/* L3022 */     fontSize: 27,
/* L3023 */     fontWeight: 'bold',
/* L3024 */     marginTop: 12,
/* L3025 */     marginBottom: 8,
/* L3026 */   },
/* L3027 */ 
/* L3028 */   sectionTitle: {
/* L3029 */     color: '#AFC2E2',
/* L3030 */     fontSize: 11,
/* L3031 */     letterSpacing: 2,
/* L3032 */     fontWeight: 'bold',
/* L3033 */     marginTop: 25,
/* L3034 */     marginBottom: 14,
/* L3035 */   },
/* L3036 */ 
/* L3037 */   progressPanel: {
/* L3038 */     backgroundColor: '#172B4D',
/* L3039 */     borderRadius: 18,
/* L3040 */     padding: 20,
/* L3041 */     borderWidth: 1,
/* L3042 */     borderColor: '#29456D',
/* L3043 */     marginTop: 22,
/* L3044 */     marginBottom: 10,
/* L3045 */   },
/* L3046 */ 
/* L3047 */   panelCaption: {
/* L3048 */     color: '#9FB9DD',
/* L3049 */     fontSize: 10,
/* L3050 */     letterSpacing: 2,
/* L3051 */     fontWeight: 'bold',
/* L3052 */   },
/* L3053 */ 
/* L3054 */   bigNumber: {
/* L3055 */     color: '#FFFFFF',
/* L3056 */     fontSize: 35,
/* L3057 */     fontWeight: 'bold',
/* L3058 */     marginVertical: 10,
/* L3059 */   },
/* L3060 */ 
/* L3061 */   progressTrack: {
/* L3062 */     height: 8,
/* L3063 */     backgroundColor: '#304563',
/* L3064 */     borderRadius: 10,
/* L3065 */     overflow: 'hidden',
/* L3066 */     marginVertical: 12,
/* L3067 */   },
/* L3068 */ 
/* L3069 */   progressFill: {
/* L3070 */     height: '100%',
/* L3071 */     backgroundColor: '#3185FF',
/* L3072 */     borderRadius: 10,
/* L3073 */   },
/* L3074 */ 
/* L3075 */   statsGrid: {
/* L3076 */     flexDirection: 'row',
/* L3077 */     flexWrap: 'wrap',
/* L3078 */     justifyContent: 'space-between',
/* L3079 */     gap: 10,
/* L3080 */     marginTop: 5,
/* L3081 */   },
/* L3082 */ 
/* L3083 */   statCard: {
/* L3084 */     width: '48%',
/* L3085 */     backgroundColor: '#141F36',
/* L3086 */     borderRadius: 15,
/* L3087 */     borderWidth: 1,
/* L3088 */     borderColor: '#263651',
/* L3089 */     padding: 15,
/* L3090 */   },
/* L3091 */ 
/* L3092 */   statIcon: {
/* L3093 */     color: '#62A0FF',
/* L3094 */     fontSize: 22,
/* L3095 */   },
/* L3096 */ 
/* L3097 */   statValue: {
/* L3098 */     color: '#FFFFFF',
/* L3099 */     fontSize: 25,
/* L3100 */     fontWeight: 'bold',
/* L3101 */     marginTop: 9,
/* L3102 */   },
/* L3103 */ 
/* L3104 */   statLabel: {
/* L3105 */     color: '#AFC2E2',
/* L3106 */     fontSize: 11,
/* L3107 */     marginTop: 4,
/* L3108 */   },
/* L3109 */ 
/* L3110 */   taskCard: {
/* L3111 */     flexDirection: 'row',
/* L3112 */     alignItems: 'center',
/* L3113 */     backgroundColor: '#141F36',
/* L3114 */     borderRadius: 13,
/* L3115 */     padding: 13,
/* L3116 */     marginBottom: 11,
/* L3117 */     borderWidth: 1,
/* L3118 */     borderColor: '#263651',
/* L3119 */   },
/* L3120 */ 
/* L3121 */   check: {
/* L3122 */     width: 24,
/* L3123 */     height: 24,
/* L3124 */     borderWidth: 1,
/* L3125 */     borderColor: '#62A0FF',
/* L3126 */     borderRadius: 7,
/* L3127 */     alignItems: 'center',
/* L3128 */     justifyContent: 'center',
/* L3129 */     marginRight: 11,
/* L3130 */   },
/* L3131 */ 
/* L3132 */   checked: {
/* L3133 */     backgroundColor: '#247BFE',
/* L3134 */   },
/* L3135 */ 
/* L3136 */   checkText: {
/* L3137 */     color: '#FFFFFF',
/* L3138 */     fontWeight: 'bold',
/* L3139 */   },
/* L3140 */ 
/* L3141 */   taskName: {
/* L3142 */     color: '#FFFFFF',
/* L3143 */     fontSize: 12,
/* L3144 */     fontWeight: 'bold',
/* L3145 */   },
/* L3146 */ 
/* L3147 */   strike: {
/* L3148 */     textDecorationLine: 'line-through',
/* L3149 */     color: '#8494AD',
/* L3150 */   },
/* L3151 */ 
/* L3152 */   smallText: {
/* L3153 */     color: '#94A3B8',
/* L3154 */     fontSize: 10,
/* L3155 */     marginTop: 6,
/* L3156 */     lineHeight: 17,
/* L3157 */   },
/* L3158 */ 
/* L3159 */   assignedLabel: {
/* L3160 */     color: '#62A0FF',
/* L3161 */     fontSize: 8,
/* L3162 */     fontWeight: 'bold',
/* L3163 */     letterSpacing: 1,
/* L3164 */     marginTop: 7,
/* L3165 */   },
/* L3166 */ 
/* L3167 */   edit: {
/* L3168 */     color: '#62A0FF',
/* L3169 */     fontSize: 10,
/* L3170 */     fontWeight: 'bold',
/* L3171 */     marginTop: 8,
/* L3172 */   },
/* L3173 */ 
/* L3174 */   delete: {
/* L3175 */     color: '#FF7777',
/* L3176 */     fontSize: 10,
/* L3177 */     fontWeight: 'bold',
/* L3178 */     marginTop: 8,
/* L3179 */   },
/* L3180 */ 
/* L3181 */   button: {
/* L3182 */     minHeight: 52,
/* L3183 */     backgroundColor: '#247BFE',
/* L3184 */     borderRadius: 12,
/* L3185 */     justifyContent: 'center',
/* L3186 */     alignItems: 'center',
/* L3187 */     padding: 13,
/* L3188 */     marginTop: 17,
/* L3189 */   },
/* L3190 */ 
/* L3191 */   buttonText: {
/* L3192 */     color: '#FFFFFF',
/* L3193 */     fontSize: 12,
/* L3194 */     fontWeight: 'bold',
/* L3195 */     letterSpacing: 1,
/* L3196 */   },
/* L3197 */ 
/* L3198 */   panel: {
/* L3199 */     backgroundColor: '#172B4D',
/* L3200 */     borderRadius: 16,
/* L3201 */     padding: 17,
/* L3202 */     borderWidth: 1,
/* L3203 */     borderColor: '#29456D',
/* L3204 */     marginTop: 18,
/* L3205 */   },
/* L3206 */ 
/* L3207 */   panelTitle: {
/* L3208 */     color: '#FFFFFF',
/* L3209 */     fontSize: 19,
/* L3210 */     fontWeight: 'bold',
/* L3211 */   },
/* L3212 */ 
/* L3213 */   label: {
/* L3214 */     color: '#AFC2E2',
/* L3215 */     fontSize: 10,
/* L3216 */     letterSpacing: 1,
/* L3217 */     fontWeight: 'bold',
/* L3218 */     marginTop: 16,
/* L3219 */     marginBottom: 8,
/* L3220 */   },
/* L3221 */ 
/* L3222 */   input: {
/* L3223 */     height: 50,
/* L3224 */     backgroundColor: '#0B1428',
/* L3225 */     borderRadius: 10,
/* L3226 */     borderWidth: 1,
/* L3227 */     borderColor: '#30415F',
/* L3228 */     paddingHorizontal: 13,
/* L3229 */     color: '#FFFFFF',
/* L3230 */     fontSize: 13,
/* L3231 */   },
/* L3232 */ 
/* L3233 */   priorityRow: {
/* L3234 */     flexDirection: 'row',
/* L3235 */     gap: 8,
/* L3236 */   },
/* L3237 */ 
/* L3238 */   priorityButton: {
/* L3239 */     flex: 1,
/* L3240 */     padding: 12,
/* L3241 */     borderWidth: 1,
/* L3242 */     borderColor: '#52627C',
/* L3243 */     borderRadius: 9,
/* L3244 */     alignItems: 'center',
/* L3245 */   },
/* L3246 */ 
/* L3247 */   priorityActive: {
/* L3248 */     backgroundColor: '#247BFE',
/* L3249 */     borderColor: '#247BFE',
/* L3250 */   },
/* L3251 */ 
/* L3252 */   priorityText: {
/* L3253 */     color: '#FFFFFF',
/* L3254 */     fontSize: 11,
/* L3255 */     fontWeight: 'bold',
/* L3256 */   },
/* L3257 */ 
/* L3258 */   cancelButton: {
/* L3259 */     padding: 13,
/* L3260 */     alignItems: 'center',
/* L3261 */   },
/* L3262 */ 
/* L3263 */   cancelText: {
/* L3264 */     color: '#AFC2E2',
/* L3265 */     fontSize: 11,
/* L3266 */     fontWeight: 'bold',
/* L3267 */   },
/* L3268 */ 
/* L3269 */   courseCard: {
/* L3270 */     backgroundColor: '#141F36',
/* L3271 */     borderWidth: 1,
/* L3272 */     borderColor: '#263651',
/* L3273 */     borderRadius: 16,
/* L3274 */     padding: 18,
/* L3275 */     marginTop: 14,
/* L3276 */   },
/* L3277 */ 
/* L3278 */   courseIcon: {
/* L3279 */     fontSize: 30,
/* L3280 */     marginBottom: 9,
/* L3281 */   },
/* L3282 */ 
/* L3283 */   courseTitle: {
/* L3284 */     color: '#FFFFFF',
/* L3285 */     fontSize: 17,
/* L3286 */     fontWeight: 'bold',
/* L3287 */     marginBottom: 7,
/* L3288 */   },
/* L3289 */ 
/* L3290 */   link: {
/* L3291 */     color: '#62A0FF',
/* L3292 */     fontSize: 11,
/* L3293 */     fontWeight: 'bold',
/* L3294 */     marginTop: 12,
/* L3295 */   },
/* L3296 */ 
/* L3297 */   lessonCard: {
/* L3298 */     flexDirection: 'row',
/* L3299 */     alignItems: 'center',
/* L3300 */     backgroundColor: '#141F36',
/* L3301 */     borderWidth: 1,
/* L3302 */     borderColor: '#263651',
/* L3303 */     borderRadius: 12,
/* L3304 */     padding: 13,
/* L3305 */     marginBottom: 10,
/* L3306 */   },
/* L3307 */ 
/* L3308 */   lessonText: {
/* L3309 */     color: '#FFFFFF',
/* L3310 */     fontSize: 12,
/* L3311 */     flex: 1,
/* L3312 */   },
/* L3313 */ 
/* L3314 */   lessonStatus: {
/* L3315 */     color: '#94A3B8',
/* L3316 */     fontSize: 9,
/* L3317 */     fontWeight: 'bold',
/* L3318 */     marginLeft: 5,
/* L3319 */   },
/* L3320 */ 
/* L3321 */   lessonDone: {
/* L3322 */     color: '#62D6A5',
/* L3323 */   },
/* L3324 */ 
/* L3325 */   historyCard: {
/* L3326 */     flexDirection: 'row',
/* L3327 */     justifyContent: 'space-between',
/* L3328 */     alignItems: 'center',
/* L3329 */     backgroundColor: '#141F36',
/* L3330 */     padding: 16,
/* L3331 */     borderRadius: 12,
/* L3332 */     marginBottom: 10,
/* L3333 */   },
/* L3334 */ 
/* L3335 */   presentText: {
/* L3336 */     color: '#62D6A5',
/* L3337 */     fontWeight: 'bold',
/* L3338 */     fontSize: 11,
/* L3339 */   },
/* L3340 */ 
/* L3341 */   empty: {
/* L3342 */     color: '#94A3B8',
/* L3343 */     textAlign: 'center',
/* L3344 */     padding: 22,
/* L3345 */     fontSize: 12,
/* L3346 */   },
/* L3347 */ 
/* L3348 */   profileCard: {
/* L3349 */     backgroundColor: '#172B4D',
/* L3350 */     borderRadius: 18,
/* L3351 */     padding: 25,
/* L3352 */     alignItems: 'center',
/* L3353 */     marginTop: 20,
/* L3354 */   },
/* L3355 */ 
/* L3356 */   largeAvatar: {
/* L3357 */     width: 78,
/* L3358 */     height: 78,
/* L3359 */     borderRadius: 26,
/* L3360 */     backgroundColor: '#247BFE',
/* L3361 */     alignItems: 'center',
/* L3362 */     justifyContent: 'center',
/* L3363 */   },
/* L3364 */ 
/* L3365 */   largeAvatarText: {
/* L3366 */     color: '#FFFFFF',
/* L3367 */     fontSize: 36,
/* L3368 */     fontWeight: 'bold',
/* L3369 */   },
/* L3370 */ 
/* L3371 */   profileName: {
/* L3372 */     color: '#FFFFFF',
/* L3373 */     fontSize: 21,
/* L3374 */     fontWeight: 'bold',
/* L3375 */     marginTop: 14,
/* L3376 */   },
/* L3377 */ 
/* L3378 */   profileRole: {
/* L3379 */     color: '#62A0FF',
/* L3380 */     fontSize: 10,
/* L3381 */     letterSpacing: 2,
/* L3382 */     marginVertical: 13,
/* L3383 */   },
/* L3384 */ 
/* L3385 */   logoutButton: {
/* L3386 */     height: 52,
/* L3387 */     backgroundColor: '#512C39',
/* L3388 */     borderRadius: 12,
/* L3389 */     justifyContent: 'center',
/* L3390 */     alignItems: 'center',
/* L3391 */     marginTop: 25,
/* L3392 */   },
/* L3393 */ 
/* L3394 */   logoutText: {
/* L3395 */     color: '#FF9DAB',
/* L3396 */     fontWeight: 'bold',
/* L3397 */     letterSpacing: 1,
/* L3398 */   },
/* L3399 */ 
/* L3400 */   bottomNav: {
/* L3401 */     height: 67,
/* L3402 */     backgroundColor: '#111C31',
/* L3403 */     borderTopWidth: 1,
/* L3404 */     borderTopColor: '#263651',
/* L3405 */     flexDirection: 'row',
/* L3406 */     justifyContent: 'space-around',
/* L3407 */     alignItems: 'center',
/* L3408 */   },
/* L3409 */ 
/* L3410 */   navItem: {
/* L3411 */     flex: 1,
/* L3412 */     alignItems: 'center',
/* L3413 */     justifyContent: 'center',
/* L3414 */   },
/* L3415 */ 
/* L3416 */   navIcon: {
/* L3417 */     color: '#7788A3',
/* L3418 */     fontSize: 19,
/* L3419 */   },
/* L3420 */ 
/* L3421 */   navLabel: {
/* L3422 */     color: '#7788A3',
/* L3423 */     fontSize: 8,
/* L3424 */     marginTop: 4,
/* L3425 */   },
/* L3426 */ 
/* L3427 */   activeNav: {
/* L3428 */     color: '#4D98FF',
/* L3429 */     fontWeight: 'bold',
/* L3430 */   },
/* L3431 */ 
/* L3432 */   authScroll: {
/* L3433 */     flexGrow: 1,
/* L3434 */     justifyContent: 'center',
/* L3435 */     padding: 24,
/* L3436 */   },
/* L3437 */ 
/* L3438 */   authBrand: {
/* L3439 */     color: '#FFFFFF',
/* L3440 */     fontSize: 29,
/* L3441 */     fontWeight: 'bold',
/* L3442 */     letterSpacing: 3,
/* L3443 */     textAlign: 'center',
/* L3444 */     marginTop: 30,
/* L3445 */   },
/* L3446 */ 
/* L3447 */   authCard: {
/* L3448 */     backgroundColor: '#141F36',
/* L3449 */     borderRadius: 19,
/* L3450 */     borderWidth: 1,
/* L3451 */     borderColor: '#263651',
/* L3452 */     padding: 20,
/* L3453 */     marginTop: 28,
/* L3454 */   },
/* L3455 */ 
/* L3456 */   passwordRow: {
/* L3457 */     height: 50,
/* L3458 */     backgroundColor: '#0B1428',
/* L3459 */     borderRadius: 10,
/* L3460 */     borderWidth: 1,
/* L3461 */     borderColor: '#30415F',
/* L3462 */     flexDirection: 'row',
/* L3463 */     alignItems: 'center',
/* L3464 */     paddingHorizontal: 13,
/* L3465 */   },
/* L3466 */ 
/* L3467 */   passwordInput: {
/* L3468 */     flex: 1,
/* L3469 */     color: '#FFFFFF',
/* L3470 */     fontSize: 13,
/* L3471 */   },
/* L3472 */ 
/* L3473 */   linkCenter: {
/* L3474 */     color: '#62A0FF',
/* L3475 */     fontSize: 12,
/* L3476 */     textAlign: 'center',
/* L3477 */     marginTop: 19,
/* L3478 */     fontWeight: 'bold',
/* L3479 */   },
/* L3480 */ 
/* L3481 */   errorText: {
/* L3482 */     color: '#FF9DAB',
/* L3483 */     fontSize: 12,
/* L3484 */     marginTop: 12,
/* L3485 */   },
/* L3486 */ 
/* L3487 */   welcomeScreen: {
/* L3488 */     flex: 1,
/* L3489 */     justifyContent: 'center',
/* L3490 */     alignItems: 'center',
/* L3491 */     padding: 28,
/* L3492 */   },
/* L3493 */ 
/* L3494 */   logo: {
/* L3495 */     width: 78,
/* L3496 */     height: 78,
/* L3497 */     borderRadius: 23,
/* L3498 */     backgroundColor: '#247BFE',
/* L3499 */     alignItems: 'center',
/* L3500 */     justifyContent: 'center',
/* L3501 */     marginBottom: 15,
/* L3502 */   },
/* L3503 */ 
/* L3504 */   logoText: {
/* L3505 */     color: '#FFFFFF',
/* L3506 */     fontSize: 48,
/* L3507 */     fontWeight: 'bold',
/* L3508 */   },
/* L3509 */ 
/* L3510 */   welcomeDivider: {
/* L3511 */     width: 50,
/* L3512 */     height: 4,
/* L3513 */     borderRadius: 5,
/* L3514 */     backgroundColor: '#247BFE',
/* L3515 */     marginVertical: 35,
/* L3516 */   },
/* L3517 */ 
/* L3518 */   welcomeTitle: {
/* L3519 */     color: '#FFFFFF',
/* L3520 */     fontSize: 25,
/* L3521 */     fontWeight: 'bold',
/* L3522 */     textAlign: 'center',
/* L3523 */   },
/* L3524 */ 
/* L3525 */   welcomeDescription: {
/* L3526 */     color: '#AAB7CE',
/* L3527 */     textAlign: 'center',
/* L3528 */     fontSize: 13,
/* L3529 */     lineHeight: 23,
/* L3530 */     marginTop: 15,
/* L3531 */     marginBottom: 20,
/* L3532 */   },
/* L3533 */ 
/* L3534 */   outlineButton: {
/* L3535 */     height: 52,
/* L3536 */     width: '100%',
/* L3537 */     borderRadius: 12,
/* L3538 */     borderWidth: 1,
/* L3539 */     borderColor: '#247BFE',
/* L3540 */     justifyContent: 'center',
/* L3541 */     alignItems: 'center',
/* L3542 */     marginTop: 12,
/* L3543 */   },
/* L3544 */ 
/* L3545 */   disabledButton: {
/* L3546 */     opacity: 0.5,
/* L3547 */   },
/* L3548 */ 
/* L3549 */   // ========================================
/* L3550 */   // ADMIN STYLES
/* L3551 */   // ========================================
/* L3552 */ 
/* L3553 */   adminTaskCard: {
/* L3554 */     flexDirection: 'row',
/* L3555 */     alignItems: 'center',
/* L3556 */     backgroundColor: '#141F36',
/* L3557 */     borderRadius: 13,
/* L3558 */     padding: 15,
/* L3559 */     marginBottom: 11,
/* L3560 */     borderWidth: 1,
/* L3561 */     borderColor: '#263651',
/* L3562 */   },
/* L3563 */ 
/* L3564 */   adminTaskActions: {
/* L3565 */     alignItems: 'flex-end',
/* L3566 */     marginLeft: 8,
/* L3567 */     gap: 5,
/* L3568 */   },
/* L3569 */ 
/* L3570 */   statusBadge: {
/* L3571 */     paddingVertical: 7,
/* L3572 */     paddingHorizontal: 9,
/* L3573 */     borderRadius: 8,
/* L3574 */     marginLeft: 8,
/* L3575 */   },
/* L3576 */ 
/* L3577 */   completedBadge: {
/* L3578 */     backgroundColor: '#163D37',
/* L3579 */   },
/* L3580 */ 
/* L3581 */   pendingBadge: {
/* L3582 */     backgroundColor: '#493923',
/* L3583 */   },
/* L3584 */ 
/* L3585 */   statusBadgeText: {
/* L3586 */     fontSize: 8,
/* L3587 */     fontWeight: 'bold',
/* L3588 */   },
/* L3589 */ 
/* L3590 */   completedBadgeText: {
/* L3591 */     color: '#62D6A5',
/* L3592 */   },
/* L3593 */ 
/* L3594 */   pendingBadgeText: {
/* L3595 */     color: '#FFAD62',
/* L3596 */   },
/* L3597 */ 
/* L3598 */   internCard: {
/* L3599 */     flexDirection: 'row',
/* L3600 */     alignItems: 'center',
/* L3601 */     backgroundColor: '#141F36',
/* L3602 */     borderRadius: 14,
/* L3603 */     padding: 14,
/* L3604 */     marginBottom: 11,
/* L3605 */     borderWidth: 1,
/* L3606 */     borderColor: '#263651',
/* L3607 */   },
/* L3608 */ 
/* L3609 */   internAvatar: {
/* L3610 */     width: 43,
/* L3611 */     height: 43,
/* L3612 */     borderRadius: 14,
/* L3613 */     backgroundColor: '#247BFE',
/* L3614 */     alignItems: 'center',
/* L3615 */     justifyContent: 'center',
/* L3616 */     marginRight: 12,
/* L3617 */   },
/* L3618 */ 
/* L3619 */   internAvatarText: {
/* L3620 */     color: '#FFFFFF',
/* L3621 */     fontSize: 19,
/* L3622 */     fontWeight: 'bold',
/* L3623 */   },
/* L3624 */ 
/* L3625 */   internName: {
/* L3626 */     color: '#FFFFFF',
/* L3627 */     fontSize: 13,
/* L3628 */     fontWeight: 'bold',
/* L3629 */   },
/* L3630 */ 
/* L3631 */   roleBadge: {
/* L3632 */     backgroundColor: '#183A60',
/* L3633 */     paddingVertical: 6,
/* L3634 */     paddingHorizontal: 8,
/* L3635 */     borderRadius: 7,
/* L3636 */     marginLeft: 5,
/* L3637 */   },
/* L3638 */ 
/* L3639 */   roleBadgeText: {
/* L3640 */     color: '#62A0FF',
/* L3641 */     fontSize: 8,
/* L3642 */     fontWeight: 'bold',
/* L3643 */   },
/* L3644 */ 
/* L3645 */   adminRoleBadge: {
/* L3646 */     backgroundColor: '#493923',
/* L3647 */   },
/* L3648 */ 
/* L3649 */   adminRoleText: {
/* L3650 */     color: '#FFAD62',
/* L3651 */   },
/* L3652 */ 
/* L3653 */   adminProfileRole: {
/* L3654 */     color: '#FFAD62',
/* L3655 */     fontSize: 10,
/* L3656 */     letterSpacing: 2,
/* L3657 */     marginVertical: 13,
/* L3658 */   },
/* L3659 */ 
/* L3660 */   // TASK ASSIGNMENT STYLES
/* L3661 */ 
/* L3662 */   assignmentOption: {
/* L3663 */     flexDirection: 'row',
/* L3664 */     alignItems: 'center',
/* L3665 */     padding: 13,
/* L3666 */     borderRadius: 11,
/* L3667 */     borderWidth: 1,
/* L3668 */     borderColor: '#30415F',
/* L3669 */     backgroundColor: '#0B1428',
/* L3670 */     marginBottom: 9,
/* L3671 */   },
/* L3672 */ 
/* L3673 */   assignmentActive: {
/* L3674 */     borderColor: '#3185FF',
/* L3675 */     backgroundColor: '#172F54',
/* L3676 */   },
/* L3677 */ 
/* L3678 */   assignmentRadio: {
/* L3679 */     width: 19,
/* L3680 */     height: 19,
/* L3681 */     borderRadius: 10,
/* L3682 */     borderWidth: 1,
/* L3683 */     borderColor: '#62A0FF',
/* L3684 */     justifyContent: 'center',
/* L3685 */     alignItems: 'center',
/* L3686 */     marginRight: 12,
/* L3687 */   },
/* L3688 */ 
/* L3689 */   assignmentRadioInner: {
/* L3690 */     width: 9,
/* L3691 */     height: 9,
/* L3692 */     borderRadius: 5,
/* L3693 */     backgroundColor: '#3185FF',
/* L3694 */   },
/* L3695 */ 
/* L3696 */   assignmentTitle: {
/* L3697 */     color: '#FFFFFF',
/* L3698 */     fontSize: 12,
/* L3699 */     fontWeight: 'bold',
/* L3700 */   },
/* L3701 */ 
/* L3702 */   assignmentInfo: {
/* L3703 */     color: '#62A0FF',
/* L3704 */     backgroundColor: '#0B1428',
/* L3705 */     borderRadius: 9,
/* L3706 */     padding: 12,
/* L3707 */     marginTop: 14,
/* L3708 */     fontSize: 11,
/* L3709 */     lineHeight: 19,
/* L3710 */   },
/* L3711 */ 
/* L3712 */   internSelectCard: {
/* L3713 */     flexDirection: 'row',
/* L3714 */     alignItems: 'center',
/* L3715 */     backgroundColor: '#0B1428',
/* L3716 */     borderRadius: 11,
/* L3717 */     borderWidth: 1,
/* L3718 */     borderColor: '#30415F',
/* L3719 */     padding: 11,
/* L3720 */     marginBottom: 9,
/* L3721 */   },
/* L3722 */ 
/* L3723 */   internSelectActive: {
/* L3724 */     borderColor: '#3185FF',
/* L3725 */     backgroundColor: '#172F54',
/* L3726 */   },
/* L3727 */ 
/* L3728 */   selectionCheck: {
/* L3729 */     color: '#62A0FF',
/* L3730 */     fontSize: 21,
/* L3731 */     fontWeight: 'bold',
/* L3732 */     marginLeft: 8,
/* L3733 */   },
/* L3734 */ 
/* L3735 */ });
