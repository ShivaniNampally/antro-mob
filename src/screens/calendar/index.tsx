import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { Calendar, Agenda } from "react-native-calendars";
import { Dropdown } from "react-native-element-dropdown";
import { useSelector } from "react-redux";
import Icon from "react-native-vector-icons/FontAwesome";
import Icon1 from "react-native-vector-icons/Ionicons";

import Header from "../../components/header";
import FooterNavbar from "../../components/footer-navbar";
import { appColor } from "../../constants/colors";
import { Announcement, Events, Meeting } from "../../assets/svg";
import { styles } from "./styles";

const CalendarScreen = ({ navigation }: any) => {
  const [viewMode, setViewMode] = useState("day");
  const [dropdownValue, setDropdownValue] = useState(viewMode);
  const { user_data } = useSelector((state: any) => state.login);
  const today = new Date().toISOString().split("T")[0];
  const [markedDates, setMarkedDates] = useState({});

  const userName = user_data?.first_name;
  const currentMonth = "July, 2024"; // Example month and year
  const meetings = [
    {
      title: "Team Meeting",
      brief: "Discuss project updates",
      time: "9:30 AM - 10:00 AM",
      clientMeeting: "Client Meeting with XYZ Corp",
      clientTime: "10:30 AM - 11:30 AM",
    },
    {
      title: "Product Review",
      brief: "Review product features",
      time: "1:00 PM - 2:00 PM",
      clientMeeting: "Client Meeting with ABC Inc.",
      clientTime: "3:00 PM - 4:00 PM",
    },
  ];

  const events: any = [
    {
      title: "Conference",
      date: "July 15 - July 16",
      time: "10:00 AM - 4:00 PM",
    },
    {
      title: "Workshop",
      date: "July 20",
      time: "9:00 AM - 5:00 PM",
    },
  ];
  const announcements = [
    {
      title: "Quarterly Results",
      date: "July 5, 2024",
      description: "Results will be announced in the meeting.",
      time: "9:30 AM",
    },
    {
      title: "New Policy Update",
      date: "July 10, 2024",
      description: "Updates on company policies and procedures.",
      time: "9:30 AM",
    },
  ];

  const items = [
    { label: "Day", value: "day" },
    { label: "Week", value: "week" },
    { label: "Month", value: "month" },
  ];

  const dayEvents = [
    {
      time: "2024-11-24T09:00:00",
      duration: 60,
      description: "Morning Meeting",
      color: "#FFDDC1", // Light pink color
    },
    {
      time: "2024-11-24T11:00:00",
      duration: 30,
      description: "Client Call",
      color: "#C1E1FF", // Light blue color
    },
    {
      time: "2024-11-25T10:00:00",
      duration: 90,
      description: "Project Planning",
      color: "#FFD1DC", // Light red color
    },
    {
      time: "2024-11-26T12:00:00",
      duration: 45,
      description: "Team Check-In",
      color: "#D1FFB0", // Light green color
    },
    {
      time: "2024-11-27T14:00:00",
      duration: 60,
      description: "Strategy Session",
      color: "#FFB3B3", // Light coral color
    },
    {
      time: "2024-11-28T08:30:00",
      duration: 60,
      description: "Client Feedback Meeting",
      color: "#C1FFC1", // Light greenish color
    },
    {
      time: "2024-11-28T11:00:00",
      duration: 30,
      description: "Team Retrospective",
      color: "#FFDF80", // Light yellow color
    },
  ];

  // Function to generate marked dates with weekends in red
  const markWeekends = () => {
    const dates: any = {};
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth(); // 0-indexed (0 = January)
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const formattedDate = date.toISOString().split("T")[0];
      const isWeekend = date.getDay() === 0 || date.getDay() === 7; // Sunday or Saturday

      if (isWeekend) {
        dates[formattedDate] = {
          customStyles: {
            container: {
              backgroundColor: "transparent",
            },
            text: {
              color: "red",
            },
          },
        };
      }
    }
    return dates;
  };

  useEffect(() => {
    const weekendMarks = markWeekends();
    setMarkedDates((prev) => ({
      ...prev,
      ...weekendMarks,
      [today]: {
        selected: true,
        selectedColor: "#00adf5",
        selectedTextColor: appColor.white,
      },
    }));
  }, []);

  // Populate events object for Agenda
  dayEvents.forEach((event) => {
    const date: any = event.time.split("T")[0]; // Get the date part
    if (!events[date]) {
      events[date] = [];
    }
    events[date].push({
      name: event.description,
      height: event.duration * 5, // Assuming 5px per minute
      color: event.color,
    });
  });

  const renderAgenda = () => {
    const itemsForRender =
      dropdownValue === "week" ? getWeekDates() : getWeekDates();

    return (
      <Agenda
        items={itemsForRender}
        selected={Object.keys(itemsForRender)[0]} // Select the first day in week view
        renderItem={(item: any) => (
          <View style={[styles.eventBlock, { backgroundColor: item.color }]}>
            <Text style={styles.eventText}>{item.name}</Text>
          </View>
        )}
        renderEmptyData={() => <Text style={styles.emptyText}>No Events</Text>}
        // Disable the week header rendering to prevent duplication
        renderSectionHeader={(section: any) => (
          <Text style={styles.sectionHeader}>{section.title}</Text>
        )}
      />
    );
  };

  const getWeekDates = () => {
    const weekDates: any = {};
    const currentDate = new Date();
    // Get the first day of the week (Sunday)
    const firstDayOfWeek = currentDate.getDate() - currentDate.getDay();

    // Create an array of dates for the week
    for (let i = 0; i < 7; i++) {
      const date = new Date(currentDate);
      date.setDate(firstDayOfWeek + i);
      const formattedDate: any = date.toISOString().split("T")[0]; // YYYY-MM-DD
      weekDates[formattedDate] = events[formattedDate] || [];
    }
    return weekDates;
  };
  const renderMeetings = () => (
    <View style={styles.section}>
      {meetings.map((meeting, index) => (
        <View key={index} style={styles.meetingContainer}>
          <View style={styles.meetingHeader}>
            <Meeting style={styles.meeting} />
            <Text style={styles.sectionTitle}>Meetings</Text>
          </View>
          <View style={styles.titleContainer}>
            <View style={styles.greenCircle} />
            <Text style={styles.meetingTitle}>{meeting.title}</Text>
          </View>
          <View style={styles.meetingRow}>
            <Icon name="clock-o" size={16} color={appColor.grey} />
            <Text style={styles.meetingTime}>{meeting.time}</Text>
          </View>
          <View style={styles.clientMeeting}>
            <View style={styles.redCircle} />
            <Text style={styles.meetingTitle}>{meeting.title}</Text>
          </View>
          <View style={styles.meetingRow}>
            <Icon name="clock-o" size={16} color={appColor.grey} />
            <Text style={styles.meetingTime}>{meeting.clientTime}</Text>
          </View>
        </View>
      ))}
    </View>
  );

  const renderEvents = () => (
    <View style={styles.section}>
      {events.map((event: any, index: any) => (
        <View key={index} style={styles.meetingContainer}>
          <View style={styles.eventContainer}>
            <Events style={styles.meeting} />
            <Text style={styles.sectionTitle}>Events</Text>
          </View>
          <View style={styles.clientMeeting}>
            <View style={styles.orangeCircle} />
            <Text style={styles.meetingTitle}>{event.title}</Text>
          </View>
          <View style={styles.meetingRow}>
            <Icon name="calendar" size={16} color={appColor.grey} />
            <Text style={styles.meetingTime}>{event.date}</Text>
          </View>
          <View style={styles.meetingRow}>
            <Icon
              name="clock-o"
              size={16}
              color={appColor.grey}
              style={styles.meeting}
            />
            <Text style={styles.eventTime}>{event.time}</Text>
          </View>
        </View>
      ))}
    </View>
  );

  const renderAnnouncements = () => (
    <View style={styles.section}>
      {announcements.map((announcement, index) => (
        <View key={index} style={styles.meetingContainer}>
          <View style={styles.eventContainer}>
            <Announcement style={styles.meeting} />
            <Text style={styles.sectionTitle}>Announcements</Text>
          </View>
          <View style={styles.clientMeeting}>
            <View style={styles.greyCircle} />
            <Text style={styles.meetingTitle}>{announcement.title}</Text>
          </View>
          <View style={styles.meetingRow}>
            <Icon name="calendar" size={16} color={appColor.grey} />
            <Text style={styles.meetingTime}>{announcement.date}</Text>
          </View>
          <View style={styles.meetingRow}>
            <Icon
              name="clock-o"
              size={16}
              color={appColor.grey}
              style={styles.meeting}
            />
            <Text style={styles.eventTime}>{announcement.time}</Text>
          </View>
        </View>
      ))}
    </View>
  );

  const renderContent = () => {
    if (dropdownValue === "day" || dropdownValue === "week") {
      return renderAgenda();
    } else if (dropdownValue === "month") {
      return (
        <ScrollView
          showsVerticalScrollIndicator={false}
          style={styles.monthView}
        >
          <Calendar
            initialDate={today}
            markedDates={markedDates}
            markingType={"custom"}
            theme={{
              backgroundColor: appColor.white,
              calendarBackground: appColor.white,
              textSectionTitleColor: appColor.greyText,
              selectedDayBackgroundColor: "#00adf5",
              selectedDayTextColor: appColor.white,
              todayTextColor: "pink",
              dayTextColor: appColor.black,
              textDisabledColor: appColor.disableaGrey,
            }}
          />
          {renderMeetings()}
          {renderEvents()}
          {renderAnnouncements()}
        </ScrollView>
      );
    }
  };

  return (
    <View style={styles.container}>
      <Header
        screenName="Calendar"
        showBackArrow
        onPressBack={() => navigation.goBack()}
      />
      <View style={styles.whiteContainer}>
        <Text style={styles.title}>Today</Text>
        <Text style={styles.welcomeText}>Welcome, {userName}</Text>
        <View style={styles.headerRow}>
          <Text style={styles.monthText}>{currentMonth}</Text>
          <Dropdown
            data={items}
            labelField="label"
            valueField="value"
            placeholder="Select View"
            value={dropdownValue}
            onChange={(item) => {
              setDropdownValue(item.value);
              setViewMode(item.value);
            }}
            renderItem={(item) => (
              <View style={styles.itemContainer}>
                <Text style={styles.itemText}>{item.label}</Text>
                {item.value === dropdownValue && (
                  <Icon1
                    name="checkmark-circle-sharp"
                    size={12}
                    color="skyblue"
                  />
                )}
              </View>
            )}
            renderLeftIcon={() => (
              <View style={styles.selectedContainer}>
                <Text style={styles.selectedText}>
                  {items.find((item) => item.value === dropdownValue)?.label}
                </Text>
              </View>
            )}
            style={styles.dropdown}
            selectedTextStyle={styles.selectedText}
            placeholderStyle={styles.placeholderStyle}
            itemTextStyle={{ color: "black", fontSize: 12 }}
          />
        </View>
        {renderContent()}
      </View>
      <FooterNavbar />
    </View>
  );
};

export default CalendarScreen;
